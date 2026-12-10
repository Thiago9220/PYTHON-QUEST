"""Builds the English version of the challenge and boss code.

Reads dist/code-i18n/content.json (from export_content.mjs) and the term maps in
this folder, renames Portuguese identifiers and translates string literals token
by token, then writes dist/code-i18n/en.json, the validation cases and a report.

Usage: python scripts/code-i18n/translate.py
"""

from __future__ import annotations

import io
import json
import keyword
import re
import tokenize
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / "dist" / "code-i18n"

NAMES = json.loads((HERE / "names_en.json").read_text(encoding="utf-8"))
LITS = json.loads((HERE / "literals_en.json").read_text(encoding="utf-8"))
BOSS_REFS = json.loads((HERE / "boss_refs_pt.json").read_text(encoding="utf-8"))

CODE_FIELDS = ("setupCode", "starterCode", "testCode", "solution")
WORD = r"(?<![A-Za-z0-9_À-ÿ]){}(?![A-Za-z0-9_À-ÿ])"

report: list[str] = []


def name_map(scope: str) -> dict[str, str]:
    return {**NAMES["global"], **NAMES["overrides"].get(scope, {})}


def sub_names(text: str, names: dict[str, str]) -> str:
    """Whole-word replacement of mapped identifiers inside a piece of text."""
    if not names:
        return text
    pattern = re.compile(
        "|".join(WORD.format(re.escape(k)) for k in sorted(names, key=len, reverse=True))
    )
    return pattern.sub(lambda m: names[m.group(0)], text)


def translate_content(content: str, scope: str, names: dict[str, str]) -> str:
    over = LITS.get("overrides", {}).get(scope, {})
    if content in over:
        return over[content]
    if content in LITS["exact"]:
        return LITS["exact"][content]
    out = content
    for pt, en in LITS["phrases"]:
        out = out.replace(pt, en)
    return sub_names(out, names)


def render(prefix: str, quote: str, content: str) -> str:
    body = content.replace("\\", "\\\\")
    if len(quote) == 1:
        body = body.replace(quote, "\\" + quote).replace("\n", "\\n").replace("\t", "\\t")
    return f"{prefix}{quote}{body}{quote}"


def split_literal(src: str) -> tuple[str, str]:
    m = re.match(r"([A-Za-z]*)('''|\"\"\"|'|\")", src)
    return m.group(1), m.group(2)


def translate_string_token(src: str, scope: str, names: dict[str, str]) -> str:
    prefix, quote = split_literal(src)
    if "r" in prefix.lower() or "b" in prefix.lower():
        over = LITS.get("source", {})
        return over.get(src, sub_names(src, names))
    import ast

    content = ast.literal_eval(src)
    new = translate_content(content, scope, names)
    return src if new == content else render(prefix, quote, new)


def translate_fstring(src: str, scope: str, names: dict[str, str]) -> str:
    over = LITS.get("overrides", {}).get(scope, {})
    if src in over:
        return over[src]
    if src in LITS["fstrings"]:
        return LITS["fstrings"][src]
    out = src
    for pt, en in LITS["phrases"]:
        out = out.replace(pt, en)
    return sub_names(out, names)


def translate_code(src: str, scope: str, used: dict) -> str:
    """Renames identifiers and translates literals; comments and layout stay as they are."""
    if not src:
        return src
    names = name_map(scope)
    lines = src.splitlines(True)
    offsets = [0]
    for line in lines:
        offsets.append(offsets[-1] + len(line))

    def pos(rc):
        return offsets[rc[0] - 1] + rc[1]

    toks = list(tokenize.generate_tokens(io.StringIO(src).readline))
    edits = []
    i = 0
    while i < len(toks):
        t = toks[i]
        if t.type == tokenize.NAME and not keyword.iskeyword(t.string) and t.string in names:
            edits.append((pos(t.start), pos(t.end), names[t.string]))
            used["names"][t.string] = names[t.string]
        elif t.type == tokenize.STRING:
            new = translate_string_token(t.string, scope, names)
            used.setdefault("seen", set()).add(new)
            if new != t.string:
                edits.append((pos(t.start), pos(t.end), new))
                used["literals"][t.string] = new
        elif t.type == tokenize.FSTRING_START:
            depth, j = 1, i + 1
            while depth:
                if toks[j].type == tokenize.FSTRING_START:
                    depth += 1
                elif toks[j].type == tokenize.FSTRING_END:
                    depth -= 1
                j += 1
            a, b = pos(t.start), pos(toks[j - 1].end)
            old = src[a:b]
            new = translate_fstring(old, scope, names)
            used.setdefault("seen", set()).add(new)
            if new != old:
                edits.append((a, b, new))
                used["literals"][old] = new
            i = j
            continue
        i += 1
    out = src
    for a, b, new in sorted(edits, reverse=True):
        out = out[:a] + new + out[b:]
    return out


def literal_content(src: str) -> str | None:
    import ast

    try:
        prefix, _ = split_literal(src)
        if "f" in prefix.lower():
            return None
        return ast.literal_eval(src)
    except Exception:
        return None


def text_pairs(used: dict) -> list[tuple[str, str, bool]]:
    """(pt, en, quoted_only) replacements for the English prose of one challenge."""
    pairs = []
    for pt_src, en_src in used["literals"].items():
        pt, en = literal_content(pt_src), literal_content(en_src)
        if pt is None:  # f-string: replace the whole source as written in hints
            pairs.append((pt_src, en_src, False))
            pairs.append((pt_src[1:], en_src[1:], False))
            continue
        if not re.search(r"[A-Za-zÀ-ÿ]", pt):
            continue
        short = len(pt) < 4 or " " not in pt and pt.lower() == pt and len(pt) < 6
        if pt in NAMES["global"]:
            short = False
        pairs.append((pt, en, short))
    for pt, en in used["names"].items():
        pairs.append((pt, en, False))
    return sorted(pairs, key=lambda p: len(p[0]), reverse=True)


PROSE_NAMES = {
    k: v
    for k, v in {**NAMES["global"], **NAMES.get("prose", {})}.items()
    if k not in set(NAMES.get("proseSkip", []))
}


def translate_text(text: str | None, pairs) -> str | None:
    """English prose: challenge-specific replacements, then generic identifier names
    used in examples, then fixed phrases (mostly expected-output formats)."""
    if not text:
        return text
    out = translate_text_pairs(text, pairs)
    out = sub_names(out, PROSE_NAMES)
    for pt, en in LITS.get("prose", []):
        out = out.replace(pt, en)
    return out


def translate_text_pairs(text: str, pairs) -> str:
    out = text
    for pt, en, quoted_only in pairs:
        if pt not in out:
            continue
        if quoted_only:
            out = re.sub(
                r"(['\"`])" + re.escape(pt) + r"\1", lambda m: m.group(1) + en + m.group(1), out
            )
        else:
            out = re.sub(WORD.format(re.escape(pt)) if re.match(r"\w", pt[0]) and re.match(r"\w", pt[-1]) else re.escape(pt), lambda m: en, out)
    return out


COMMENTS: dict[str, str] = {}
missing_comments: dict[str, set] = {}


def translate_comments(src: str, pairs, scope: str) -> str:
    """Replaces Portuguese comments with their English text (starter_comments_en.ts),
    adjusting the identifiers they mention."""
    if not src or "#" not in src:
        return src
    lines = src.splitlines(True)
    offsets = [0]
    for line in lines:
        offsets.append(offsets[-1] + len(line))
    edits = []
    for t in tokenize.generate_tokens(io.StringIO(src).readline):
        if t.type != tokenize.COMMENT:
            continue
        key = t.string[1:].strip()
        if not key:
            continue
        en = COMMENTS.get(key)
        if en is None:
            if PT_HINT.search(key):
                missing_comments.setdefault(key, set()).add(scope)
            en = key
        new = "# " + translate_text(en, pairs)
        a = offsets[t.start[0] - 1] + t.start[1]
        b = offsets[t.end[0] - 1] + t.end[1]
        edits.append((a, b, new))
    for a, b, new in sorted(edits, reverse=True):
        src = src[:a] + new + src[b:]
    return src


def check_collisions(scope: str, used: dict, sources: list[str]):
    """Flags renames that would merge two different names or literals into one."""
    names = used["names"]
    present = set()
    for src in sources:
        if not src:
            continue
        for t in tokenize.generate_tokens(io.StringIO(src).readline):
            if t.type == tokenize.NAME:
                present.add(t.string)
    targets = {}
    for pt, en in names.items():
        targets.setdefault(en, []).append(pt)
        if en in present and en not in names:
            report.append(f"NAME-COLLISION {scope}: {pt} -> {en} (already used)")
    for en, pts in targets.items():
        if len(pts) > 1:
            report.append(f"NAME-MERGE {scope}: {pts} -> {en}")
    lit_targets = {}
    for pt, en in used["literals"].items():
        lit_targets.setdefault(literal_content(en) or en, set()).add(literal_content(pt) or pt)
    for en, pts in lit_targets.items():
        if len(pts) > 1:
            report.append(f"LITERAL-MERGE {scope}: {sorted(pts)} -> {en!r}")


def answer_key(ch: dict) -> dict:
    """Answers of the analysis tab (non-coding challenges); the same ids in both languages."""
    return (ch.get("brief") or {}).get("answerKey") or {}


PT_HINT = re.compile(
    r"[ãõçáéíóúâêô]|\b(?:de|do|da|dos|das|em|com|para|sem|nao|não|foi|os|um|uma|"
    r"setor|registro|senha|nivel|acesso|pacote|porta|erro|sistema|ativo|pronto|pronta|"
    r"criado|criada|gerado|treinado|configurado|carregado|ok\w+)\b",
    re.I,
)


def main():
    content = json.loads((WORK / "content.json").read_text(encoding="utf-8"))
    COMMENTS.update(content["starterCommentsEn"])
    en_ch, en_boss, cases = {}, {}, []
    leftovers = {}

    for world in content["worlds"]:
        for ch in world["challenges"]:
            cid = ch["id"]
            used = {"names": {}, "literals": {}}
            tr = content["challengesEn"].get(cid, {})
            code = {f: translate_code(ch.get(f) or "", cid, used) for f in CODE_FIELDS}
            if tr.get("starterCode"):
                code["starterCode"] = translate_code(tr["starterCode"], cid, used)
            check_collisions(cid, used, [ch.get(f) for f in CODE_FIELDS])
            pairs = text_pairs(used)
            for f in ("starterCode", "solution"):
                code[f] = translate_comments(code[f], pairs, cid)
            texts = {
                k: translate_text(tr.get(k), pairs)
                for k in ("title", "description", "narrative", "concept", "conceptExplanation", "introStory", "successStory")
                if tr.get(k)
            }
            texts["hints"] = [translate_text(h, pairs) for h in tr.get("hints", [])]
            feedback = None
            if ch.get("checkFeedback"):
                feedback = {}
                for key, val in ch["checkFeedback"].items():
                    new_key = translate_content(key, cid, name_map(cid))
                    feedback[new_key] = val if isinstance(val, str) else {"pt": val["pt"], "en": translate_text(val["en"], pairs)}
            entry = {k: v for k, v in code.items() if v != (ch.get(k) or "") or (k == "starterCode" and v)}
            entry["_texts"] = texts
            if feedback is not None:
                entry["checkFeedback"] = feedback
            entry["_expectedOutputPt"] = ch.get("expectedOutput") or ""
            en_ch[cid] = entry
            for new in used.get("seen", ()):
                body = literal_content(new) if literal_content(new) is not None else new
                if PT_HINT.search(body):
                    leftovers.setdefault(new, set()).add(cid)
            if ch.get("solution"):
                cases.append({"id": cid, "kind": "challenge", "setup": code["setupCode"], "code": code["solution"], "test": code["testCode"],
                              "answers": answer_key(ch), "starter": code["starterCode"]})

    for bid, boss in content["bosses"].items():
        used = {"names": {}, "literals": {}}
        acts = []
        refs_pt = BOSS_REFS.get(bid, [])
        refs_en = []
        for i, act in enumerate(boss["acts"]):
            acts.append({
                "setupCode": translate_code(act["setupCode"], bid, used),
                "starterHint": translate_code(act.get("starterHint") or "", bid, used),
                "checks": [translate_code(o["check"], bid, used) for o in act["objectives"]],
            })
            refs_en.append(translate_code(refs_pt[i], bid, used) if i < len(refs_pt) else None)
        check_collisions(bid, used, [a["setupCode"] for a in boss["acts"]] + [o["check"] for a in boss["acts"] for o in a["objectives"]])
        pairs = text_pairs(used)
        tr = content["bossesEn"].get(bid, {})
        texts = {
            "acts": [
                {
                    "narrative": translate_text(a.get("narrative"), pairs),
                    "objectives": [translate_text(o, pairs) for o in a.get("objectives", [])],
                    "hints": [translate_text(h, pairs) for h in a.get("hints", [])],
                }
                for a in tr.get("acts", [])
            ]
        }
        en_boss[bid] = {"acts": acts, "_texts": texts, "_refs": refs_en}
        for i, act in enumerate(acts):
            if i < len(refs_en) and refs_en[i] is not None:
                cases.append({
                    "id": f"{bid}#{i}", "kind": "boss",
                    "setup": "\n".join(a["setupCode"] for a in acts[: i + 1]),
                    "code": "\n".join(refs_en[: i + 1]),
                    "checks": act["checks"],
                })
        for new in used.get("seen", ()):
            body = literal_content(new) if literal_content(new) is not None else new
            if PT_HINT.search(body):
                leftovers.setdefault(new, set()).add(bid)
        for act in acts:
            act["starterHint"] = translate_comments(act["starterHint"], pairs, bid)

    (WORK / "en.json").write_text(json.dumps({"challenges": en_ch, "bosses": en_boss}, ensure_ascii=False, indent=1), encoding="utf-8")
    (WORK / "cases_en.json").write_text(json.dumps(cases, ensure_ascii=False), encoding="utf-8")
    cases_pt = [
        {"id": ch["id"], "kind": "challenge", "setup": ch.get("setupCode") or "", "code": ch["solution"], "test": ch["testCode"],
         "answers": answer_key(ch), "starter": ch.get("starterCode") or ""}
        for world in content["worlds"]
        for ch in world["challenges"]
        if ch.get("solution")
    ]
    (WORK / "cases_pt.json").write_text(json.dumps(cases_pt, ensure_ascii=False), encoding="utf-8")
    for key, where in sorted(missing_comments.items()):
        report.append(f"COMMENT-MISSING {sorted(where)[:3]}: {key}")
    for lit, where in sorted(leftovers.items()):
        report.append(f"PT-LEFT {sorted(where)[:3]}: {lit}")
    (WORK / "report.txt").write_text("\n".join(report), encoding="utf-8")
    print(f"{len(en_ch)} challenges, {len(en_boss)} bosses, {len(cases)} cases, {len(report)} report lines")


if __name__ == "__main__":
    main()
