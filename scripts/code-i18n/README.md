# English challenge code

The challenges are written in Portuguese, including the Python code: variable names,
strings, tests, solutions and expected output. These scripts produce the English
version of that code. They rename identifiers and translate string literals token by
token, run every solution through the game's Pyodide runtime to prove the English tests
still pass, and write the result into the game.

The game uses `client/src/lib/i18n/challenge_code_en.ts` only when the English language
is active. Each entry stores a fingerprint of the Portuguese code it was generated
from. If a Portuguese challenge changes and the scripts are not run again, that
challenge falls back to its Portuguese code. It keeps working, and the dev build
prints a warning.

## When to run

Run the scripts after changing the code of a challenge or boss: `setupCode`,
`starterCode`, `testCode`, `solution`, `expectedOutput`, `checkFeedback` or boss
`checks`. A text-only change in the English files does not need them.

## Steps

From the repository root:

```sh
node scripts/code-i18n/export_content.mjs        # challenges and English texts -> dist/code-i18n/content.json
python scripts/code-i18n/translate.py            # -> en.json, cases_en.json, cases_pt.json, report.txt
node scripts/code-i18n/validate.mjs dist/code-i18n/cases_pt.json dist/code-i18n/results_pt.json
node scripts/code-i18n/validate.mjs dist/code-i18n/cases_en.json dist/code-i18n/results_en.json
python scripts/code-i18n/build_ts.py             # writes challenge_code_en.ts and updates the English texts
node scripts/code-i18n/check_runtime.mjs         # rebuilds the cases from what the game serves in English
node scripts/code-i18n/validate.mjs dist/code-i18n/runtime_cases.json dist/code-i18n/results_runtime.json
```

`build_ts.py` refuses to run while any English case fails. It uses the Portuguese
results to decide the English expected output: when the Portuguese `expectedOutput`
matches what the solution prints, the English one is what the English solution prints.

`validate.mjs` installs the `_qa` harness from `client/src/lib/python/qaHarness.ts`
before each case, as the game does. Each case carries the challenge's
`brief.answerKey` (`answers`) and `starterCode` (`starter`), so modality challenges
(see `docs/modalidades.md`) validate with the right answers and can compare against
the original code. On Windows, `build_ts.py` writes files with CRLF line endings.

## Term maps

- `names_en.json`: identifiers. `global` applies everywhere and `overrides` applies to
  one challenge or boss. `prose` lists names that only appear in English texts, and
  `proseSkip` lists Portuguese names that are also English words.
- `literals_en.json`: strings. `exact` maps a string's content, `fstrings` maps the
  source of an f-string, and `phrases` lists substrings replaced in every literal.
  `overrides` applies to one challenge, and `prose` fixes English texts that describe an
  output format.
- `boss_refs_pt.json`: a reference solution for each boss act, written by
  `make_boss_refs.py`. Bosses have no solution field, so these exist only for validation.

After a change, read `dist/code-i18n/report.txt` and run `scan_prose.py` to find
Portuguese words left in the English texts.
