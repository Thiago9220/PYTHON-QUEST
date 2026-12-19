import { describe, expect, it } from "vitest";
import { runCompose } from "@/lib/dockerCompose";
import { baseState, networksOf, runDocker, type State } from "@/lib/dockerEngine";
import { needsEvidence, playShift, repairValid, scenarios, startShift } from "@/lib/dockerShift";
import { shiftText } from "@/lib/i18n/dockerShift";
import { DOCKER_PROGRESS_KEY, isLocalProgressKey } from "@/lib/localProgress";
import { isMirroredKey } from "@/lib/desktopSettings";

const run = (s: State, cmd: string) => runDocker(s, cmd, true);
const build = (...commands: string[]) => commands.reduce((state, cmd) => {
  const result = run(state, cmd);
  expect(result.failed, cmd).toBe(false);
  return result.state;
}, baseState());

describe("Docker Engine virtual", () => {
  it("separa o ambiente de build e mantém o histórico da imagem depois de editar o arquivo", () => {
    const invalid = { ...baseState(), dockerfile: "RUN npm install" };
    expect(run(invalid, "docker build -t app .").failed).toBe(true);
    const dockerfile = "FROM node:20 AS builder\nENV BUILD=1\nFROM node:20-alpine\nENV RUN=1\nCOPY --from=builder /dist ./dist";
    const built = run({ ...baseState(), dockerfile }, "docker build -t app .").state;
    expect(built.images[0].defaultEnv).toEqual({ RUN: "1" });
    expect(built.images[0].multiStage).toBe(true);
    const history = run({ ...built, dockerfile: "FROM nginx" }, "docker history app");
    expect(history.lines.map(l => l.text).join(" ")).toContain("node:20-alpine");
  });

  it("não publica duas vezes uma porta ativa e revalida conflitos no start", () => {
    const cmd = "docker run -d --name web -p 8080:80 nginx";
    const second = cmd.replace("web", "alt");
    const s = build(cmd);
    expect(run(s, second).failed).toBe(true);
    const other = build(cmd, "docker stop web", second);
    expect(run(other, "docker start web").failed).toBe(true);
    expect(run(other, "docker restart web").failed).toBe(true);
    expect(other.containers[0].status).toBe("stopped");
  });

  it.each(["-p", "-v", "-p 80:0 nginx", "-p x:80 nginx", "-p 65536:80 nginx", "-v data nginx"])("rejeita opções inválidas sem lançar exceção (%s)", options => {
    const s = baseState();
    const result = run(s, "docker run " + options);
    expect(result.failed).toBe(true);
    expect(result.state).toBe(s);
  });

  it("separa portas do host, do processo e do protocolo", () => {
    const s = build("docker run -d -p 8080:81 nginx", "docker run -d -p 8081:6379 redis:7", "docker run -d -p 8082:80 nginx");
    for (const port of [8080, 8081, 8099]) expect(run(s, "curl localhost:" + port).failed).toBe(true);
    const valid = run(s, "curl http://localhost:8082/");
    expect(valid.probe?.status).toBe(200);
    expect(valid.state._curled).toBe(false);
  });

  it("mantém o código de saída do postgres e os logs de erro ao reiniciar", () => {
    const s = build("docker run -d --name db postgres:16", "docker restart db");
    expect(s.containers[0]).toMatchObject({ status: "stopped", exitCode: 1 });
    expect(run(s, "docker logs --tail 1 db").lines).toHaveLength(1);
    expect(run(s, "docker logs --tail 1 db").lines[0].text).toContain("POSTGRES_PASSWORD");
    expect(run(s, "docker exec db env").failed).toBe(true);
    expect(run(s, "docker ps").state._listed).toBe(false);
  });

  it("descarta a camada gravável e preserva o volume no system prune", () => {
    const s = build("docker run -d --name a -v carga:/dados alpine sleep 3600",
      'docker exec a sh -c "echo A > /tmp/a.txt"', 'docker exec a sh -c "echo B > /dados/b.txt"',
      "docker stop a", "docker system prune", "docker run -d --name b -v carga:/mnt alpine sleep 3600");
    expect(run(s, "docker exec b cat /tmp/a.txt").failed).toBe(true);
    expect(run(s, "docker exec b cat /mnt/b.txt").lines[0].text).toBe("B");
    expect(run(s, "docker volume rm carga").failed).toBe(true);
  });

  it("mantém redes adicionais até disconnect e remove só a rede indicada", () => {
    const s = build("docker network create cais", "docker run -d --name cliente alpine sleep 3600",
      "docker network connect cais cliente", "docker network prune");
    expect(networksOf(s.containers[0])).toEqual(["bridge", "cais"]);
    expect(run(s, "docker network rm cais").failed).toBe(true);
    expect(run(s, "docker network connect cais cliente").failed).toBe(true);
    const detached = run(s, "docker network disconnect bridge cliente").state;
    expect(networksOf(detached.containers[0])).toEqual(["cais"]);
    expect(networksOf(s.containers[0])).toEqual(["bridge", "cais"]);
  });
});

describe("Compose do nível clássico", () => {
  const file = `version: '3.8'
services:
  site:
    image: nginx:alpine
    ports:
      - "9090:80"
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: exemplo
      POSTGRES_DB: cargas
    volumes:
      - dados:/var/lib/postgresql/data
volumes:
  dados:`;
  it("lê imagem, ambiente, portas e volume, sem duplicar serviços no segundo up", () => {
    const s = { ...build("docker run -d --name proj_outro nginx"), composeFile: file };
    const up = runCompose(s, "up -d", false).state;
    expect(up.containers[1]).toMatchObject({ imageRef: "nginx:alpine", ports: [{ host: 9090, container: 80 }] });
    expect(up.containers[2].env.POSTGRES_DB).toBe("cargas");
    expect(run(up, "curl localhost:9090").probe?.status).toBe(200);
    expect(runCompose(up, "up", true).state.containers).toEqual(up.containers);
    expect(runCompose(up, "logs", false).lines.length).toBeGreaterThan(0);
    const updated = runCompose({ ...up, composeFile: file.replace("9090", "8181") }, "up", true).state;
    expect(run(updated, "curl localhost:9090").failed).toBe(true);
    expect(run(updated, "curl localhost:8181").probe?.status).toBe(200);
    expect(updated.containers.find(c => c.composeService === "db")?.id).toBe(up.containers[2].id);
    const down = runCompose(updated, "down", true).state;
    expect(down.volumes[0].name).toBe("dados");
    expect(down.containers).toEqual(s.containers);
  });
  it("recusa um arquivo inválido sem alterar o ambiente", () => {
    for (const composeFile of [file.replace("9090", "99999"), file.replace("image:", "unknown:"), file.replace("postgres:16", "unknown:20")]) {
      const s = { ...baseState(), composeFile };
      const result = runCompose(s, "up", true);
      expect(result.state).toBe(s);
      expect(result.lines.some(l => l.type === "err")).toBe(true);
    }
  });
});

describe("Plantão de deploy", () => {
  it.each(["pt", "en"] as const)("os seis chamados exigem evidência, reparo e prova (%s)", lang => {
    scenarios.forEach((task, index) => {
      const lesson = shiftText[lang][task.id];
      expect(lesson.options[lesson.answer]).toBeTruthy();
      let shift = startShift(index);
      const initial = JSON.stringify(shift.initial);
      const issue = (cmd: string) => { shift = playShift(shift, cmd, lang === "en").shift; };
      issue(task.repair[0]);
      expect(shift.current).toBe(shift.initial);
      issue(task.test);
      expect(shift.verified).toBe(false);
      task.checks.forEach(issue);
      expect(needsEvidence(shift), task.id).toBeUndefined();
      expect(repairValid(shift)).toBe(false);
      task.repair.forEach(issue);
      expect(repairValid(shift), task.id).toBe(true);
      expect(shift.verified).toBe(false);
      issue(task.test);
      expect(shift.verified, task.id).toBe(true);
      expect(JSON.stringify(shift.initial)).toBe(initial);
    });
  });

  it("não dá crédito por recriar o portal quando o ID precisa sobreviver", () => {
    let shift = startShift(0);
    for (const cmd of ["docker ps --all", "docker rm portal", scenarios[0].setup[0], "curl localhost:8080"]) {
      shift = playShift(shift, cmd, false).shift;
    }
    expect(shift.verified).toBe(false);
  });

  it("distingue indisponibilidade da API, DNS e banco durante o reparo final", () => {
    let s = startShift(5).current;
    const probe = () => run(s, "curl localhost:8080/health").probe;
    const issue = (cmd: string) => { s = run(s, cmd).state; };
    expect(probe()?.status).toBe(0);
    issue("docker rm -f api");
    issue("docker run -d --name api -p 8080:8000 docas/api:1.0");
    expect(probe()).toMatchObject({ status: 503, message: expect.stringContaining("localhost") });
    issue("docker rm -f api");
    issue("docker run -d --name api -p 8080:8000 -e DB_HOST=db docas/api:1.0");
    issue("docker start db");
    expect(probe()?.message).toContain("ENOTFOUND");
    issue("docker network connect cais api");
    expect(probe()?.status).toBe(200);
  });

  it("espelha o progresso no desktop e limpa no novo jogo", () => {
    expect(isLocalProgressKey(DOCKER_PROGRESS_KEY)).toBe(true);
    expect(isMirroredKey(DOCKER_PROGRESS_KEY)).toBe(true);
  });
});
