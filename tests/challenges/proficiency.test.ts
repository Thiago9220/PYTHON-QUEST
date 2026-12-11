/**
 * Avaliações de proficiência no Pyodide real, em português e em inglês:
 * - a solução de referência com o gabarito passa;
 * - outra solução correta, escrita de outro jeito, também passa;
 * - saída fixa (imprimir o exemplo do enunciado) reprova nos casos ocultos;
 * - o defeito que cada avaliação mede reprova na verificação certa;
 * - resposta errada na aba Análise reprova.
 *
 * Rode com: npm run test:challenges
 */
import { beforeAll, describe, expect, it } from "vitest";
import { ASSESSMENTS, getAssessment } from "../../client/src/lib/progression/assessments";
import { createPythonWorker, type PythonWorker, type Validation } from "./pyodide-worker";

let worker: PythonWorker;

beforeAll(async () => {
  worker = await createPythonWorker();
});

const failedKeys = (result: Validation) =>
  [...new Set(result.report?.cases.filter((c) => !c.passed).map((c) => c.key) ?? [])].sort();

const lines = (...rows: string[]) => rows.join("\n");

/** Soluções corretas escritas de outro jeito que a de referência. */
const ALTERNATIVES: Record<string, Record<"pt" | "en", string>> = {
  "cert-vila-variaveis": {
    pt: lines(
      "partes = leitura.split(':')",
      "n = int(partes[2].strip())",
      "cheias, soltas = divmod(n, 12)",
      "print('Portão: ' + partes[0].strip().upper())",
      "print('Carga: {} ({} letras)'.format(partes[1], len(partes[1])))",
      "print('Caixas:', cheias, 'cheias,', soltas, 'soltas')",
      "print('Prioridade:', n >= 40)",
    ),
    en: lines(
      "parts = reading.split(':')",
      "n = int(parts[2].strip())",
      "full, loose = divmod(n, 12)",
      "print('Gate: ' + parts[0].strip().upper())",
      "print('Cargo: {} ({} letters)'.format(parts[1], len(parts[1])))",
      "print('Boxes:', full, 'full,', loose, 'loose')",
      "print('Priority:', n >= 40)",
    ),
  },
  "cert-vale-condicoes": {
    pt: lines(
      "if cracha in autorizados:",
      "    if alerta:",
      "        print('AGUARDE')",
      "    elif nivel >= 3 or carga == 'medica':",
      "        print('LIBERADO')",
      "    else:",
      "        print('AGUARDE')",
      "else:",
      "    print('NEGADO')",
    ),
    en: lines(
      "if badge in authorized:",
      "    if alert:",
      "        print('HOLD')",
      "    elif level >= 3 or cargo == 'medical':",
      "        print('UNLOCKED')",
      "    else:",
      "        print('HOLD')",
      "else:",
      "    print('DENIED')",
    ),
  },
};

/** O defeito que a avaliação mede, e a verificação que precisa reprovar. */
const DEFECTS: Record<string, { code: Record<"pt" | "en", string>; fails: string[] }[]> = {
  "cert-vila-variaveis": [
    {
      // Sem strip(): o código do portão sai com os espaços da leitura.
      code: {
        pt: lines(
          "codigo, carga, unidades = leitura.split(':')",
          "unidades = int(unidades)",
          "print(f'Portão: {codigo.upper()}')",
          "print(f'Carga: {carga} ({len(carga)} letras)')",
          "print(f'Caixas: {unidades // 12} cheias, {unidades % 12} soltas')",
          "print(f'Prioridade: {unidades >= 40}')",
        ),
        en: lines(
          "gate, cargo, units = reading.split(':')",
          "units = int(units)",
          "print(f'Gate: {gate.upper()}')",
          "print(f'Cargo: {cargo} ({len(cargo)} letters)')",
          "print(f'Boxes: {units // 12} full, {units % 12} loose')",
          "print(f'Priority: {units >= 40}')",
        ),
      },
      fails: ["gate-code"],
    },
    {
      // > no lugar de >=: 40 unidades deixam de ser prioridade.
      code: {
        pt: lines(
          "codigo, carga, unidades = leitura.strip().split(':')",
          "unidades = int(unidades)",
          "print(f'Portão: {codigo.upper()}')",
          "print(f'Carga: {carga} ({len(carga)} letras)')",
          "print(f'Caixas: {unidades // 12} cheias, {unidades % 12} soltas')",
          "print(f'Prioridade: {unidades > 40}')",
        ),
        en: lines(
          "gate, cargo, units = reading.strip().split(':')",
          "units = int(units)",
          "print(f'Gate: {gate.upper()}')",
          "print(f'Cargo: {cargo} ({len(cargo)} letters)')",
          "print(f'Boxes: {units // 12} full, {units % 12} loose')",
          "print(f'Priority: {units > 40}')",
        ),
      },
      fails: ["priority"],
    },
  ],
  "cert-vale-condicoes": [
    {
      // > no lugar de >=: o nível 3 deixa de liberar.
      code: {
        pt: lines(
          "if cracha not in autorizados:",
          "    print('NEGADO')",
          "elif not alerta and (nivel > 3 or carga == 'medica'):",
          "    print('LIBERADO')",
          "else:",
          "    print('AGUARDE')",
        ),
        en: lines(
          "if badge not in authorized:",
          "    print('DENIED')",
          "elif not alert and (level > 3 or cargo == 'medical'):",
          "    print('UNLOCKED')",
          "else:",
          "    print('HOLD')",
        ),
      },
      fails: ["level-boundary"],
    },
    {
      // Sem parênteses: and vem antes de or e a carga médica fura o alerta.
      code: {
        pt: lines(
          "if cracha not in autorizados:",
          "    print('NEGADO')",
          "elif not alerta and nivel >= 3 or carga == 'medica':",
          "    print('LIBERADO')",
          "else:",
          "    print('AGUARDE')",
        ),
        en: lines(
          "if badge not in authorized:",
          "    print('DENIED')",
          "elif not alert and level >= 3 or cargo == 'medical':",
          "    print('UNLOCKED')",
          "else:",
          "    print('HOLD')",
        ),
      },
      fails: ["alert"],
    },
  ],
};

it("toda avaliação tem solução alternativa e defeitos testados", () => {
  expect(Object.keys(ALTERNATIVES).sort()).toEqual(ASSESSMENTS.map(({ id }) => id).sort());
  expect(Object.keys(DEFECTS).sort()).toEqual(ASSESSMENTS.map(({ id }) => id).sort());
});

describe.each(["pt", "en"] as const)("avaliações em %s", (lang) => {
  describe.each(ASSESSMENTS.map(({ id }) => [id] as const))("%s", (id) => {
    const challenge = getAssessment(id)!.challenge[lang];
    const answers = challenge.brief!.answerKey;

    it("a solução de referência passa e imprime o exemplo do enunciado", async () => {
      const result = await worker.validate(challenge.solution!, challenge, { answers, lang });
      expect(result.correct, `${result.feedback} ${failedKeys(result)}`).toBe(true);
      expect(result.output.trim()).toBe(challenge.expectedOutput.trim());
      const known = new Set(Object.keys(challenge.brief!.checks));
      expect(result.report!.cases.map((c) => c.key).filter((k) => !known.has(k))).toEqual([]);
    });

    it("outra solução correta também passa", async () => {
      const result = await worker.validate(ALTERNATIVES[id][lang], challenge, { answers, lang });
      expect(result.correct, `${result.feedback} ${failedKeys(result)}`).toBe(true);
    });

    it("saída fixa reprova nos casos ocultos", async () => {
      const hardcoded = challenge.expectedOutput
        .split("\n")
        .map((line) => `print(${JSON.stringify(line)})`)
        .join("\n");
      const result = await worker.validate(hardcoded, challenge, { answers, lang });
      expect(result.correct).toBe(false);
      // O harness junta os casos de mesma chave: a falha oculta reprova a chave inteira.
      expect(failedKeys(result).length).toBeGreaterThan(0);
    });

    it.each(DEFECTS[id].map((defect, i) => [i, defect] as const))("defeito %i reprova na verificação certa", async (_i, defect) => {
      const result = await worker.validate(defect.code[lang], challenge, { answers, lang });
      expect(result.correct).toBe(false);
      expect(failedKeys(result)).toEqual(defect.fails);
    });

    it("resposta errada na análise reprova", async () => {
      const [question] = challenge.brief!.questions!;
      const wrong = question.kind === "choice" ? question.options.find((o) => o.id !== answers![question.id])!.id : "";
      const result = await worker.validate(challenge.solution!, challenge, { answers: { [question.id]: wrong }, lang });
      expect(result.correct).toBe(false);
      expect(failedKeys(result)).toEqual([question.id]);
    });
  });
});
