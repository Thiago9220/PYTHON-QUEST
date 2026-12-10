/**
 * Harness de verificação instalado no worker do Pyodide como o módulo `_quest`.
 *
 * O testCode dos desafios usa `_qa` para validar comportamento, e não texto:
 * casos com entradas diferentes (visíveis e ocultos), scripts executados com
 * limite de passos, análise estrutural (AST), testes por mutação e métricas de
 * desempenho por contagem de operações. `_qa.report_json()` devolve o
 * relatório lido por client/src/lib/modalities/report.ts.
 *
 * `sandbox` isola o código do jogador: bloqueia os módulos que dão acesso ao
 * navegador e à rede (js, pyodide...) enquanto o código e os testes rodam.
 *
 * O texto é Python puro (String.raw): não use crase nem "${" aqui.
 */
export const QA_HARNESS_PY = String.raw`
import ast
import builtins
import contextlib
import copy
import io
import json
import os
import shutil
import sys
import types

HARNESS_FILE = '_quest.py'
WORKDIR = '/home/pyodide/quest'
DEFAULT_STEPS = 200000
_MISSING = object()


class StepLimitExceeded(BaseException):
    """Interrompe um código que passou do limite de passos (provável loop infinito)."""


def _repr(value, limit=240):
    try:
        text = repr(value)
    except Exception:
        text = '<?>'
    return text if len(text) <= limit else text[: limit - 1] + '…'


def _show(value):
    if value is None:
        return None
    return value if isinstance(value, str) else _repr(value)


def _error_text(exc):
    if isinstance(exc, StepLimitExceeded):
        return 'StepLimit'
    message = str(exc)
    name = type(exc).__name__
    return name + ': ' + message if message else name


class OpCounter:
    """Conta operações sobre registros rastreados (comparações e hash)."""

    def __init__(self):
        self.count = 0
        self.active = False
        self.limit = None

    def tick(self):
        if self.active:
            self.count += 1
            if self.limit is not None and self.count > self.limit:
                raise StepLimitExceeded(self.limit)


OPS = OpCounter()


class Tracked(str):
    """Texto que se comporta como str e conta cada comparação e cálculo de hash."""

    __slots__ = ()

    def __eq__(self, other):
        OPS.tick()
        return str.__eq__(self, other)

    def __ne__(self, other):
        OPS.tick()
        return str.__ne__(self, other)

    def __lt__(self, other):
        OPS.tick()
        return str.__lt__(self, other)

    def __le__(self, other):
        OPS.tick()
        return str.__le__(self, other)

    def __gt__(self, other):
        OPS.tick()
        return str.__gt__(self, other)

    def __ge__(self, other):
        OPS.tick()
        return str.__ge__(self, other)

    def __hash__(self):
        OPS.tick()
        return str.__hash__(self)


class Run:
    """Resultado de run_script: saída, erro (texto) e as variáveis do script."""

    def __init__(self, output, error, namespace):
        self.output = output
        self.error = error
        self.namespace = namespace


class _Normalize(ast.NodeTransformer):
    """Apaga nomes e valores: sobra só a estrutura do trecho."""

    def visit_Name(self, node):
        return ast.copy_location(ast.Name(id='_', ctx=node.ctx), node)

    def visit_Constant(self, node):
        return ast.copy_location(ast.Constant(value=type(node.value).__name__), node)

    def visit_arg(self, node):
        node.arg = '_'
        node.annotation = None
        return node


def _shape(node):
    clean = _Normalize().visit(copy.deepcopy(node))
    return ast.dump(clean, annotate_fields=False, include_attributes=False)


class QA:
    def __init__(self):
        self.kept = {}
        self.begin_checks()

    # -- ciclo de vida ------------------------------------------------------
    def start_run(self):
        """Início de cada execução: limpa estado e a pasta de trabalho."""
        self.kept = {}
        self.begin_checks()
        self.reset_workspace()

    def begin_checks(self, answers=None):
        self.cases = []
        self.metrics = []
        self.tests = []
        self.answers = {str(k): str(v) for k, v in (answers or {}).items()}

    # -- arquivos -----------------------------------------------------------
    def reset_workspace(self):
        try:
            os.chdir('/')
            shutil.rmtree(WORKDIR, ignore_errors=True)
            os.makedirs(WORKDIR, exist_ok=True)
            os.chdir(WORKDIR)
        except OSError:
            pass

    def write_file(self, name, text):
        with open(name, 'w', encoding='utf-8') as handle:
            handle.write(text)

    def keep(self, name, value):
        """Guarda a versão do setup (ex.: a classe sob teste) fora do alcance do jogador."""
        self.kept[name] = value
        return value

    def kept_value(self, name):
        return self.kept[name]

    # -- execução com limite ------------------------------------------------
    def limited(self, fn, steps=DEFAULT_STEPS):
        """Chama fn() contando as linhas executadas fora do harness."""
        if not steps:
            return fn()
        counter = [0]

        def tracer(frame, event, arg):
            if frame.f_code.co_filename == HARNESS_FILE:
                return None
            if event == 'line':
                counter[0] += 1
                if counter[0] > steps:
                    raise StepLimitExceeded(steps)
            return tracer

        previous = sys.gettrace()
        sys.settrace(tracer)
        try:
            return fn()
        finally:
            sys.settrace(previous)

    def run(self, fn, steps=DEFAULT_STEPS):
        """(valor, erro): erro é o texto da exceção, ou 'StepLimit'."""
        try:
            return self.limited(fn, steps), None
        except (Exception, SystemExit, StepLimitExceeded) as exc:
            return None, _error_text(exc)

    def run_script(self, source, env=None, inputs=None, steps=DEFAULT_STEPS):
        """Executa um script num espaço de nomes novo, com variáveis e entradas próprias."""
        namespace = {'__name__': '__main__', '__builtins__': builtins}
        for key, value in (env or {}).items():
            namespace[key] = copy.deepcopy(value)
        feed = [str(item) for item in (inputs or [])]

        def fake_input(prompt=''):
            if not feed:
                raise EOFError('EOF when reading a line')
            return feed.pop(0)

        namespace['input'] = fake_input
        buffer = io.StringIO()
        try:
            compiled = compile(source, '<exec>', 'exec')
        except SyntaxError as exc:
            return Run('', _error_text(exc), namespace)

        def go():
            with contextlib.redirect_stdout(buffer):
                exec(compiled, namespace)

        _, error = self.run(go, steps)
        return Run(buffer.getvalue(), error, namespace)

    # -- casos --------------------------------------------------------------
    def _record(self, key, passed, observed=None, expected=None, error=None, hidden=False, secret=False):
        passed = bool(passed)
        for case in self.cases:
            if case['key'] == key:
                if case['passed'] and not passed:
                    case.update(passed=False, observed=observed, error=error,
                                expected=None if case['secret'] else expected)
                return passed
        self.cases.append({
            'key': key,
            'passed': passed,
            'hidden': bool(hidden),
            'secret': bool(secret),
            'observed': observed,
            'expected': None if secret else expected,
            'error': error,
        })
        return passed

    def check(self, key, passed, observed=None, expected=None, hidden=False):
        """Registra uma verificação. A mesma chave repetida só passa se todas passarem."""
        return self._record(key, passed, _show(observed), _show(expected), None, hidden)

    def case(self, key, actual, expected, hidden=False, steps=DEFAULT_STEPS, same=None):
        """Compara um valor, ou o retorno de uma função sem argumentos, com o esperado."""
        if callable(actual):
            value, error = self.run(actual, steps)
        else:
            value, error = actual, None
        passed = False
        if error is None:
            try:
                passed = bool(same(value, expected)) if same else value == expected
            except Exception as exc:
                error = _error_text(exc)
        observed = None if error else _repr(value)
        return self._record(key, passed, observed, _repr(expected), error, hidden)

    def expect_output(self, key, run, expected, hidden=False):
        """Compara a saída de run_script (sem espaços nas pontas) com o texto esperado."""
        observed = run.output.strip()
        wanted = expected.strip()
        passed = run.error is None and observed == wanted
        return self._record(key, passed, observed, wanted, run.error, hidden)

    # -- respostas (abas de análise) ------------------------------------------
    def answer(self, key):
        return self.answers.get(key, '').strip()

    def answer_number(self, key):
        text = self.answer(key).replace(',', '.')
        try:
            number = float(text)
        except ValueError:
            return None
        return int(number) if number.is_integer() else number

    def check_answer(self, key, correct):
        """Resposta de leitura ou investigação: confere sem nunca revelar a certa."""
        given = self.answer(key)
        if isinstance(correct, (int, float)) and not isinstance(correct, bool):
            passed = self.answer_number(key) == correct
        else:
            passed = given.casefold() == str(correct).strip().casefold()
        return self._record(key, passed, given or None, None, None, False, True)

    # -- estrutura do código (AST) --------------------------------------------
    def functions(self, source):
        return [node for node in ast.walk(ast.parse(source))
                if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef))]

    def called_names(self, source):
        names = set()
        for node in ast.walk(ast.parse(source)):
            if isinstance(node, ast.Call):
                if isinstance(node.func, ast.Name):
                    names.add(node.func.id)
                elif isinstance(node.func, ast.Attribute):
                    names.add(node.func.attr)
        return names

    def assigned_names(self, source):
        return {node.id for node in ast.walk(ast.parse(source))
                if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Store)}

    def duplicated_blocks(self, source, min_statements=3):
        """Blocos com a mesma estrutura repetidos (nomes e valores ignorados): linhas de cada cópia."""
        groups = {}
        for node in ast.walk(ast.parse(source)):
            if isinstance(node, (ast.If, ast.For, ast.While, ast.With, ast.Try)):
                size = sum(1 for inner in ast.walk(node) if isinstance(inner, ast.stmt))
                if size >= min_statements:
                    groups.setdefault(_shape(node), []).append(node.lineno)
        return [sorted(lines) for lines in groups.values() if len(lines) > 1]

    # -- testes do jogador (mutação) --------------------------------------------
    def collect_tests(self, namespace):
        return [(name, value) for name, value in list(namespace.items())
                if name.startswith('test') and isinstance(value, types.FunctionType)]

    def run_tests(self, namespace, target, factory, steps=DEFAULT_STEPS):
        """Troca namespace[target] por factory() antes de cada teste e roda a suíte."""
        original = namespace.get(target, _MISSING)
        results = []
        try:
            for name, test in self.collect_tests(namespace):
                namespace[target] = factory()
                _, error = self.run(test, steps)
                results.append({'name': name, 'passed': error is None, 'error': error})
        finally:
            if original is _MISSING:
                namespace.pop(target, None)
            else:
                namespace[target] = original
        return results

    def mutation_suite(self, namespace, target, reference, mutants, steps=DEFAULT_STEPS):
        """A suíte precisa passar na versão correta e falhar em cada mutante.

        reference e cada mutante são funções sem argumentos que devolvem a
        implementação; são chamadas antes de cada teste (estado novo por teste).
        """
        tests = self.collect_tests(namespace)
        self.check('suite-has-tests', len(tests) > 0, observed=str(len(tests)))
        baseline = self.run_tests(namespace, target, reference, steps)
        self.tests = baseline
        failing = [result for result in baseline if not result['passed']]
        reference_ok = len(baseline) > 0 and not failing
        observed = failing[0]['name'] + ': ' + (failing[0]['error'] or '') if failing else None
        self._record('suite-passes-reference', reference_ok, observed)
        for key, factory in mutants:
            results = self.run_tests(namespace, target, factory, steps)
            killers = [result['name'] for result in results if not result['passed']]
            self._record(key, reference_ok and bool(killers), ', '.join(killers) or None)

    # -- desempenho -----------------------------------------------------------
    def tracked(self, values):
        """Cópias rastreadas dos valores: objetos distintos mesmo quando iguais."""
        return [Tracked(value) for value in values]

    def measure(self, fn, data, limit=None, lines=True):
        """Roda fn(data) contando comparações, hashes e linhas executadas.

        Para ao passar de limit (stopped=True), para não esperar um algoritmo lento.
        """
        stopped = False
        error = None
        result = None

        def tracer(frame, event, arg):
            if frame.f_code.co_filename == HARNESS_FILE:
                return None
            if event == 'line':
                OPS.tick()
            return tracer

        previous = sys.gettrace()
        OPS.count = 0
        OPS.limit = limit
        OPS.active = True
        if lines:
            sys.settrace(tracer)
        try:
            result = fn(data)
        except StepLimitExceeded:
            stopped = True
        except (Exception, SystemExit) as exc:
            error = _error_text(exc)
        finally:
            if lines:
                sys.settrace(previous)
            OPS.active = False
            OPS.limit = None
        return {'result': result, 'ops': OPS.count, 'stopped': stopped, 'error': error}

    def metric(self, key, value, budget, baseline=None, error=None):
        passed = error is None and value <= budget
        self.metrics.append({
            'key': key,
            'value': int(value),
            'budget': int(budget),
            'baseline': None if baseline is None else int(baseline),
            'passed': passed,
        })
        return self._record(key, passed, str(int(value)), '<= ' + str(int(budget)), error)

    # -- fim --------------------------------------------------------------------
    def finish(self):
        if not self.cases:
            raise AssertionError('qa-empty')
        if any(not case['passed'] for case in self.cases):
            raise AssertionError('qa')

    def report_json(self):
        return json.dumps({'cases': self.cases, 'metrics': self.metrics, 'tests': self.tests},
                          ensure_ascii=False)


qa = QA()


_BLOCKED_ROOTS = frozenset({'js', 'pyodide', 'pyodide_js', '_pyodide', 'micropip', 'pyodide_http'})
_HIDDEN_ROOTS = frozenset({'js', 'pyodide_js'})
_BLOCKED_MESSAGE = {
    'pt': "O módulo '{0}' não está disponível: o código das missões roda isolado, sem acesso à rede nem ao navegador.",
    'en': "The module '{0}' is not available: mission code runs isolated, without network or browser access.",
}


class _BlockHidden:
    """Impede reimportar os módulos escondidos por outro caminho (ex.: importlib)."""

    def __init__(self, sandbox):
        self.sandbox = sandbox

    def find_spec(self, fullname, path=None, target=None):
        if self.sandbox.active and fullname.split('.')[0] in _HIDDEN_ROOTS:
            raise ImportError(_BLOCKED_MESSAGE[self.sandbox.lang].format(fullname))
        return None


class Sandbox:
    """Isola o código do jogador enquanto ele e os testes rodam."""

    def __init__(self):
        self.active = False
        self.lang = 'pt'
        self.hidden = {}
        self.original_import = None
        sys.meta_path.insert(0, _BlockHidden(self))

    def enter(self, lang='pt'):
        if self.active:
            return
        self.lang = 'en' if lang == 'en' else 'pt'
        original = builtins.__import__
        self.original_import = original
        sandbox = self

        def guarded_import(name, globals=None, locals=None, fromlist=(), level=0):
            importer = (globals or {}).get('__name__')
            if level == 0 and importer == '__main__' and name.split('.')[0] in _BLOCKED_ROOTS:
                raise ImportError(_BLOCKED_MESSAGE[sandbox.lang].format(name))
            return original(name, globals, locals, fromlist, level)

        builtins.__import__ = guarded_import
        for name in list(sys.modules):
            if name.split('.')[0] in _HIDDEN_ROOTS:
                self.hidden[name] = sys.modules.pop(name)
        self.active = True

    def exit(self):
        if not self.active:
            return
        builtins.__import__ = self.original_import
        sys.modules.update(self.hidden)
        self.hidden = {}
        self.active = False


sandbox = Sandbox()
`;
