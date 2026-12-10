import { beforeAll, it } from "vitest";
import { createPythonWorker, type PythonWorker } from "../challenges/pyodide-worker";
let worker: PythonWorker;
beforeAll(async () => { worker = await createPythonWorker(); });
it("perf", async () => {
  const code = `
import _quest
qa = _quest.qa
starter = '''
def contar_acessos(registros):
    acessos = {}
    vistos = []
    for cracha in registros:
        if cracha not in vistos:
            vistos.append(cracha)
            acessos[cracha] = registros.count(cracha)
    return acessos
'''
alts = {
 'starter': starter,
 'get': '''
def contar_acessos(registros):
    acessos = {}
    for cracha in registros:
        acessos[cracha] = acessos.get(cracha, 0) + 1
    return acessos
''',
 'counter': '''
from collections import Counter
def contar_acessos(registros):
    return dict(Counter(registros))
''',
 'counter-raw': '''
from collections import Counter
def contar_acessos(registros):
    return Counter(registros)
''',
 'in-dict': '''
def contar_acessos(registros):
    acessos = {}
    for cracha in registros:
        if cracha in acessos:
            acessos[cracha] += 1
        else:
            acessos[cracha] = 1
    return acessos
''',
 'sorted': '''
def contar_acessos(registros):
    acessos = {}
    anterior = None
    for cracha in sorted(registros):
        if cracha == anterior:
            acessos[cracha] += 1
        else:
            acessos[cracha] = 1
            anterior = cracha
    return acessos
''',
 'set-count': '''
def contar_acessos(registros):
    return {c: registros.count(c) for c in set(registros)}
''',
}
for n, d in [(5, 3), (100, 25), (800, 200)]:
    data = ['L-%04d' % (k * 37 % d) for k in range(n)]
    for name, src in alts.items():
        ns = qa.run_script(src).namespace
        m = qa.measure(ns['contar_acessos'], qa.tracked(data), limit=10**7)
        print(n, d, name, m['ops'], m['error'])
`;
  const r = await worker.run(code, "");
  console.log(r.output ?? JSON.stringify(r));
}, 300_000);
