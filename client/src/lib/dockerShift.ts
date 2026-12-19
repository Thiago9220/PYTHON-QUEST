import {
  baseState, findContainer, networksOf, pgRoot, readFile, runDocker,
  type Container, type Line, type State,
} from "./dockerEngine";

const webTest = "curl localhost:8080";
const internalTest = "docker exec cliente wget -qO- http://portal:80";
const healthTest = "curl localhost:8080/health";
const filePath = "/dados/turno.txt";
const transfer = 'docker exec emissor sh -c "echo LOTE-42 > /dados/turno.txt"';
const web = "docker run -d --name portal -p 8080:80 nginx:alpine";

export const scenarios = [
  {
    id: "lifecycle",
    setup: [web, "docker stop portal"],
    checks: ["docker ps -a"],
    repair: ["docker start portal"],
    test: webTest,
  },
  {
    id: "publish",
    setup: [web.replace("8080:80", "8080:81")],
    checks: [webTest, "docker port portal", "docker logs portal"],
    repair: ["docker stop portal", "docker rm portal", web],
    test: webTest,
  },
  {
    id: "environment",
    setup: ["docker run -d --name db -e POSTGRES_DB=cargas postgres:16"],
    checks: ["docker ps -a", "docker logs db"],
    repair: ["docker rm db", "docker run -d --name db -e POSTGRES_PASSWORD=lab -e POSTGRES_DB=cargas postgres:16"],
    test: "docker exec db pg_isready -U postgres -d cargas",
  },
  {
    id: "storage",
    setup: ["docker run -d --name emissor -v arquivo:/dados alpine sleep 3600"],
    checks: ["docker inspect emissor", transfer],
    repair: ["docker stop emissor", "docker rm emissor", "docker run -d --name leitor -v arquivo:/dados alpine sleep 3600"],
    test: "docker exec leitor cat /dados/turno.txt",
  },
  {
    id: "network",
    setup: ["docker network create cais", "docker run -d --name portal --network cais nginx:alpine", "docker run -d --name cliente alpine sleep 3600"],
    checks: [internalTest, "docker network inspect cais"],
    repair: ["docker network connect cais cliente"],
    test: internalTest,
  },
  {
    id: "recovery",
    setup: [
      "docker network create cais",
      `docker run -d --name db --network cais -e POSTGRES_PASSWORD=lab -e POSTGRES_DB=cargas -v pgdata:${pgRoot} postgres:16`,
      "docker stop db",
      "docker run -d --name api -p 8080:80 -e DB_HOST=localhost docas/api:1.0",
    ],
    checks: ["docker ps -a", "docker inspect api", healthTest],
    repair: ["docker start db", "docker stop api", "docker rm api", "docker run -d --name api -p 8080:8000 --network cais -e DB_HOST=db docas/api:1.0"],
    test: healthTest,
  },
] as const;

export type Scenario = typeof scenarios[number];
export interface Shift {
  task: Scenario;
  initial: State;
  current: State;
  evidence: string[];
  verified: boolean;
}

export function startShift(index: number): Shift {
  const task = scenarios[index];
  let state = baseState();
  if (task.id === "recovery") {
    state.registry.push({ name: "docas/api", tag: "1.0", size: "48MB", id: "ca6a51d0ca51" });
  }
  for (const cmd of task.setup) {
    state = runDocker(state, cmd, false).state;
  }
  return { task, initial: state, current: state, evidence: [], verified: false };
}

export function needsEvidence(shift: Shift) {
  return shift.task.checks.find(check => !shift.evidence.includes(check));
}

function mounted(c: Container | undefined, name: string, path: string) {
  return c?.volumes.some(v => v.host === name && v.container === path);
}

export function repairValid(shift: Shift): boolean {
  const { current: s, initial } = shift;
  const named = (name: string) => s.containers.find(c => c.name === name);
  const original = (name: string) => initial.containers.find(c => c.name === name)?.id;
  const portal = named("portal");
  const db = named("db");
  const reader = named("leitor");
  const client = named("cliente");
  const api = named("api");
  switch (shift.task.id) {
    case "lifecycle": return portal?.status === "running" && portal.id === original("portal");
    case "publish": return portal?.status === "running" && portal.imageRef === "nginx:alpine" &&
      portal.ports.some(p => p.host === 8080 && p.container === 80);
    case "environment": return db?.status === "running" && db.imageRef === "postgres:16" &&
      !!db.env.POSTGRES_PASSWORD && db.env.POSTGRES_DB === "cargas" && readFile(s, db, pgRoot + "/database") === "cargas";
    case "storage": return !named("emissor") && reader?.status === "running" && !!mounted(reader, "arquivo", "/dados") &&
      readFile(s, reader, filePath) === "LOTE-42";
    case "network": return client?.status === "running" && portal?.status === "running" &&
      client.id === original("cliente") && portal.id === original("portal") &&
      networksOf(client).includes("cais") && networksOf(client).includes("bridge") && networksOf(portal).includes("cais") && !portal.ports.length;
    case "recovery": return api?.status === "running" && api.imageRef === "docas/api:1.0" &&
      api.ports.some(p => p.host === 8080 && p.container === 8000) &&
      api.env.DB_HOST === "db" && networksOf(api).includes("cais") &&
      db?.status === "running" && db.id === original("db") && !!mounted(db, "pgdata", pgRoot) &&
      networksOf(db).includes("cais") && !db.ports.length;
  }
}

export function playShift(shift: Shift, raw: string, en: boolean): { shift: Shift; lines: Line[] } {
  const cmd = raw.trim().replace(/\s+/g, " ");
  const { task, current } = shift;
  const reject = (text: string) => ({ shift, lines: [{ type: "err" as const, text }] });
  if (shift.verified) return reject(en ? "Answer the question above or restart the incident." : "Responda à pergunta acima ou reinicie o chamado.");
  const missing = needsEvidence(shift);
  if (missing && /^docker (run|start|restart|stop|rm|rmi|system|network (connect|disconnect|rm|prune)|volume (rm|prune))\b/.test(cmd)) {
    return reject((en ? "Before making changes, collect evidence with " : "Antes de alterar o ambiente, colete evidências com ") + missing);
  }
  const result = runDocker(current, cmd, en);
  const { state, lines, failed, probe } = result;
  const evidence = new Set(shift.evidence);
  const canonical = cmd.replace(/^docker ps --all$/, "docker ps -a")
    .replace(/^docker logs --tail [1-9]\d* /, "docker logs ")
    .replace(/^docker (inspect|port|logs) (\S+)$/, (_, action, ref) =>
      "docker " + action + " " + (findContainer(current, ref)?.name ?? ref));
  const clientRequest = /^docker exec (?:-it )?cliente wget -qO- http:\/\/portal(?::80)?\/?$/.test(cmd);
  if (missing) {
    for (const check of task.checks) {
      if (check === transfer) {
        const writer = findContainer(state, "emissor");
        if (writer && readFile(state, writer, filePath) === "LOTE-42") evidence.add(check);
      } else if (check === webTest || check === healthTest) {
        if (failed && probe?.port === 8080 && probe.path === (check === webTest ? "/" : "/health")) evidence.add(check);
      } else if (check === internalTest) {
        if (clientRequest && failed) evidence.add(check);
      } else if (!failed && (canonical === check || (check === "docker port portal" && canonical === "docker inspect portal"))) {
        evidence.add(check);
      }
    }
  }
  const next = { ...shift, current: state, evidence: [...evidence] };
  const tested = !failed && (task.test === webTest || task.test === healthTest
    ? probe?.status === 200 && probe.port === 8080 && probe.path === (task.test === webTest ? "/" : "/health")
    : task.test === internalTest ? clientRequest : cmd === task.test);
  if (tested && !needsEvidence(next)) {
    next.verified = repairValid(next);
    if (!next.verified) lines.push({ type: "info", text: en
      ? "The command succeeded. Check the incident requirements before closing."
      : "O comando funcionou. Confira os requisitos do chamado antes de encerrar." });
  }
  if (!lines.length && !failed) lines.push({ type: "info", text: en ? "Command completed." : "Comando concluído." });
  return { shift: next, lines };
}
