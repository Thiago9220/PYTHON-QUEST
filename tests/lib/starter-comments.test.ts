/**
 * O código inicial tem versões em inglês. Para conteúdo sem uma versão gerada,
 * a tradução de comentários mantém o código executável intacto.
 */
import { describe, expect, it } from "vitest";
import { WORLDS } from "../../client/src/lib/challenges";
import { getLocalizedWorld, localizeStarterComments } from "../../client/src/lib/i18n/localize";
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
  it("traduz o código e o comentário da Refinaria mostrados no editor", () => {
    const refinaria = WORLDS.find((w) => w.id === "refinaria-dados")!;
    const first = getLocalizedWorld(refinaria, "en").challenges[0];
    expect(first.starterCode).toBe(
      "import pandas as pd\n" +
        "data = {'Name': ['Lia', 'Vicente', 'Benedito'], 'Level': [5, 7, 9]}\n" +
        "# Create the DataFrame 'df' and print it with print(df)\n"
    );
  });

  it("mantém o português no modo português", () => {
    const refinaria = WORLDS.find((w) => w.id === "refinaria-dados")!;
    expect(getLocalizedWorld(refinaria, "pt").challenges[0].starterCode).toContain(
      "# Crie o DataFrame 'df'"
    );
  });

  it("o fallback altera apenas os comentários", () => {
    for (const [id, pt] of starterPairs()) {
      const ptLines = pt.split("\n");
      const enLines = localizeStarterComments(pt).split("\n");
      expect(enLines.length, id).toBe(ptLines.length);
      ptLines.forEach((line, i) => {
        expect(codePart(enLines[i]), `${id} linha ${i + 1}`).toBe(codePart(line));
      });
    }
  });

  it("usa o código, a saída e a resposta da Lia no idioma da missão", () => {
    const alpha = WORLDS.find((world) => world.id === "vila-variaveis")!;
    const [ptCall, ptGate] = getLocalizedWorld(alpha, "pt").challenges;
    const [enCall, enGate] = getLocalizedWorld(alpha, "en").challenges;
    expect(ptCall.solution).toBe("print('Docas, na escuta?')");
    expect(enCall.solution).toBe("print('Docks, do you copy?')");
    expect(enCall.testCode).toContain(enCall.expectedOutput);
    expect(ptGate.solution).toBe("nome = 'D-04'\nprint(nome)");
    expect(enGate.solution).toBe("name = 'D-04'\nprint(name)");
    expect([ptCall, ptGate, enCall, enGate].every((mission) => mission.successNpc === "Lia")).toBe(true);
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
