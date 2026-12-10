/**
 * Harness `_qa` e isolamento do código do jogador, no Pyodide real do jogo.
 * Os desafios das novas modalidades dependem destas garantias.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { createPythonWorker, type PythonWorker } from "./pyodide-worker";

let worker: PythonWorker;

beforeAll(async () => {
  worker = await createPythonWorker();
});

const challenge = (testCode: string, setupCode = "", starterCode = "") => ({
  setupCode,
  testCode,
  starterCode,
  expectedOutput: "",
});

describe("harness _qa", () => {
  it("registra casos visíveis e ocultos, com observado e esperado", async () => {
    const result = await worker.validate(
      "def dobro(x):\n    return x * 2",
      challenge(
        "_qa.case('visivel', lambda: dobro(2), 4)\n" +
          "_qa.case('oculto', lambda: dobro(-1), -2, hidden=True)\n" +
          "_qa.case('quebrado', lambda: dobro(3), 7)\n" +
          "_qa.finish()",
      ),
    );
    expect(result.correct).toBe(false);
    const cases = Object.fromEntries(result.report!.cases.map((c) => [c.key, c]));
    expect(cases.visivel).toMatchObject({ passed: true, observed: "4", expected: "4" });
    expect(cases.oculto).toMatchObject({ passed: true, hidden: true });
    expect(cases.quebrado).toMatchObject({ passed: false, observed: "6", expected: "7" });
  });

  it("interrompe um loop infinito pelo limite de passos, sem derrubar o worker", async () => {
    const result = await worker.validate(
      "def espera():\n    while True:\n        pass",
      challenge("_qa.case('loop', lambda: espera(), None, steps=5000)\n_qa.finish()"),
    );
    expect(result.correct).toBe(false);
    expect(result.report!.cases[0]).toMatchObject({ key: "loop", passed: false, error: "StepLimit" });
  });

  it("roda o script do jogador com variáveis e entradas diferentes", async () => {
    const result = await worker.validate(
      "nome = input()\nprint(saudacao + ', ' + nome)",
      challenge(
        "r1 = _qa.run_script(code, {'saudacao': 'Ola'}, inputs=['Lia'])\n" +
          "r2 = _qa.run_script(code, {'saudacao': 'Oi'}, inputs=['Vicente'])\n" +
          "_qa.expect_output('a', r1, 'Ola, Lia')\n" +
          "_qa.expect_output('b', r2, 'Oi, Vicente')\n" +
          "_qa.finish()",
        "saudacao = 'Ola'\nimport sys, io\nsys.stdin = io.StringIO('Lia\\n')",
      ),
    );
    expect(result.correct, result.feedback).toBe(true);
  });

  it("detecta blocos duplicados pela estrutura, ignorando nomes e valores", async () => {
    const duplicated = "if a > 1:\n    print('x')\nelse:\n    print('y')\nif b > 2:\n    print('z')\nelse:\n    print('w')";
    const result = await worker.validate(
      duplicated,
      challenge("_qa.check('dup', len(_qa.duplicated_blocks(code, 3)) == 1)\n_qa.finish()", "a = 0\nb = 0"),
    );
    expect(result.correct, result.feedback).toBe(true);
  });

  it("roda a suíte do jogador contra a versão correta e contra mutantes", async () => {
    const tests = "def test_soma():\n    assert soma(2, 3) == 5";
    const testCode = [
      "_qa.mutation_suite(globals(), 'soma', lambda: (lambda a, b: a + b), [",
      "    ('mutante-sub', lambda: (lambda a, b: a - b)),",
      "    ('mutante-igual', lambda: (lambda a, b: 5)),",
      "])",
      "_qa.finish()",
    ].join("\n");
    const result = await worker.validate(tests, challenge(testCode, "def soma(a, b):\n    return a + b"));
    const cases = Object.fromEntries(result.report!.cases.map((c) => [c.key, c.passed]));
    expect(cases).toEqual({
      "suite-has-tests": true,
      "suite-passes-reference": true,
      "mutante-sub": true,
      "mutante-igual": false,
    });
    expect(result.report!.tests).toEqual([{ name: "test_soma", passed: true, error: null }]);
  });

  it("conta operações sobre registros rastreados e para ao passar do limite", async () => {
    const testCode = [
      "dados = ['a', 'b', 'a', 'c'] * 50",
      "lento = _qa.measure(lambda r: {x: r.count(x) for x in r}, _qa.tracked(dados), limit=2000)",
      "rapido = _qa.measure(lambda r: len(set(r)), _qa.tracked(dados), limit=2000)",
      "_qa.check('lento-parou', lento['stopped'])",
      "_qa.check('rapido-terminou', not rapido['stopped'] and rapido['result'] == 3)",
      "_qa.metric('custo', rapido['ops'], 2000, baseline=lento['ops'])",
      "_qa.finish()",
    ].join("\n");
    const result = await worker.validate("pass", challenge(testCode));
    expect(result.correct, result.feedback).toBe(true);
    expect(result.report!.metrics[0].value).toBeLessThan(2000);
  });

  it("confere respostas da aba Análise sem revelar a certa", async () => {
    const testCode = "_qa.check_answer('q1', 3)\n_qa.check_answer('q2', 'a')\n_qa.finish()";
    const right = await worker.validate("pass", challenge(testCode), { answers: { q1: " 3 ", q2: "A" } });
    expect(right.correct, right.feedback).toBe(true);
    const wrong = await worker.validate("pass", challenge(testCode), { answers: { q1: "4", q2: "a" } });
    expect(wrong.correct).toBe(false);
    expect(wrong.report!.cases[0]).toMatchObject({ key: "q1", passed: false, secret: true, observed: "4", expected: null });
  });

  it("entrega o código inicial original ao teste (testes de caracterização)", async () => {
    const result = await worker.validate(
      "print(1 + 1)",
      challenge("_qa.check('original', starter_code.strip() == 'print(2)')\n_qa.finish()", "", "print(2)\n"),
    );
    expect(result.correct, result.feedback).toBe(true);
  });
});

describe("isolamento do código do jogador", () => {
  it("bloqueia o acesso ao navegador e à rede (js, pyodide)", async () => {
    for (const code of ["import js", "from pyodide.http import pyfetch", "import importlib\nimportlib.import_module('js')"]) {
      const result = await worker.validate(code, challenge("_qa.check('ok', True)\n_qa.finish()"));
      expect(result.correct, code).toBe(false);
      expect(result.executionFailed, code).toBe(true);
      expect(result.feedback, code).toContain("não está disponível");
    }
  });

  it("devolve o acesso aos módulos internos depois da execução", async () => {
    const blocked = await worker.validate("import js", challenge("_qa.check('ok', True)\n_qa.finish()"));
    expect(blocked.executionFailed).toBe(true);
    // O worker continua funcionando (pacotes, setup, próximo desafio).
    const ok = await worker.validate(
      "import pandas as pd\nprint(len(pd.DataFrame({'a': [1, 2]})))",
      challenge("_qa.check('ok', output.strip() == '2')\n_qa.finish()"),
    );
    expect(ok.correct, ok.feedback).toBe(true);
  });

  it("apaga a pasta de trabalho entre execuções", async () => {
    await worker.validate("open('rastro.txt', 'w').write('x')", challenge("_qa.check('ok', True)\n_qa.finish()"));
    const result = await worker.validate(
      "import os\nprint(os.path.exists('rastro.txt'))",
      challenge("_qa.check('limpo', output.strip() == 'False')\n_qa.finish()"),
    );
    expect(result.correct, result.feedback).toBe(true);
  });

  it("limita a saída devolvida à interface, mas testa a saída completa", async () => {
    const result = await worker.validate(
      "print('x' * 150000)",
      challenge("_qa.check('completa', len(output.strip()) == 150000)\n_qa.finish()"),
    );
    expect(result.correct, result.feedback).toBe(true);
    expect(result.output.length).toBeLessThan(110000);
  });
});
