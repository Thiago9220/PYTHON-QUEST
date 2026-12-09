/**
 * No modo inglês, os comentários do código inicial (desafios e atos de chefe)
 * aparecem em inglês; o código, os nomes de variáveis e as strings não mudam.
 */
import { describe, expect, it } from "vitest";
import { WORLDS } from "../../client/src/lib/challenges";
import { getLocalizedWorld } from "../../client/src/lib/i18n/localize";
import { STARTER_COMMENTS_EN } from "../../client/src/lib/i18n/starter_comments_en";

/** Pares [PT, EN] de todo código inicial: desafios e atos dos chefes. */
function starterPairs(): Array<[string, string, string]> {
  const pairs: Array<[string, string, string]> = [];
  for (const world of WORLDS) {
    const en = getLocalizedWorld(world, "en");
    world.challenges.forEach((c, i) => {
      pairs.push([c.id, c.starterCode, en.challenges[i].starterCode]);
    });
    world.boss?.acts.forEach((act, i) => {
      if (act.starterHint !== undefined) {
        pairs.push([act.id, act.starterHint, en.boss!.acts[i].starterHint ?? ""]);
      }
    });
  }
  return pairs;
}

/** Parte da linha antes do comentário, ignorando "#" dentro de strings. */
function codePart(line: string): string {
  let quote: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === "'" || ch === '"') {
      quote = ch;
    } else if (ch === "#") {
      return line.slice(0, i);
    }
  }
  return line;
}

describe("comentários do código inicial em inglês", () => {
  it("traduz o comentário da Refinaria mostrado no editor", () => {
    const refinaria = WORLDS.find((w) => w.id === "refinaria-dados")!;
    const first = getLocalizedWorld(refinaria, "en").challenges[0];
    expect(first.starterCode).toBe(
      "import pandas as pd\n" +
        "dados = {'Nome': ['Lia', 'Vicente', 'Benedito'], 'Nivel': [5, 7, 9]}\n" +
        "# Create the DataFrame 'df' and print it with print(df)\n"
    );
  });

  it("mantém o português no modo português", () => {
    const refinaria = WORLDS.find((w) => w.id === "refinaria-dados")!;
    expect(getLocalizedWorld(refinaria, "pt").challenges[0].starterCode).toContain(
      "# Crie o DataFrame 'df'"
    );
  });

  it("não altera nada fora dos comentários", () => {
    for (const [id, pt, en] of starterPairs()) {
      if (id === "py-01") continue; // tem starterCode próprio em inglês
      const ptLines = pt.split("\n");
      const enLines = en.split("\n");
      expect(enLines.length, id).toBe(ptLines.length);
      ptLines.forEach((line, i) => {
        expect(codePart(enLines[i]), `${id} linha ${i + 1}`).toBe(codePart(line));
      });
    }
  });

  it("toda tradução corresponde a um comentário que existe", () => {
    const comments = new Set<string>();
    for (const [, pt] of starterPairs()) {
      for (const line of pt.split("\n")) {
        const code = codePart(line);
        if (code.length < line.length) comments.add(line.slice(code.length + 1).trim());
      }
    }
    const unused = Object.keys(STARTER_COMMENTS_EN).filter((k) => !comments.has(k));
    expect(unused).toEqual([]);
  });

  it("não sobra instrução em português nos comentários em inglês", () => {
    const ptWords = /\b(imprima|crie|calcule|verifique|defina|use .* para|com|para|uma|um|não|depois|sua|seu)\b/i;
    const leftovers: string[] = [];
    for (const [id, , en] of starterPairs()) {
      for (const line of en.split("\n")) {
        const code = codePart(line);
        if (code.length === line.length) continue;
        const comment = line.slice(code.length + 1).replace(/(['"]).*?\1/g, "");
        if (ptWords.test(comment)) leftovers.push(`${id}: ${line.trim()}`);
      }
    }
    expect(leftovers).toEqual([]);
  });
});
