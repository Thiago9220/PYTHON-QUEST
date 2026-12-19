import { DOCKER_SIM_EN } from "./i18n/docker_en";
import { networksOf, runDocker, type Line, type State } from "./dockerEngine";

interface Service {
  name: string;
  image: string;
  options: string[];
}

const unquote = (value: string) => value.trim().replace(/^(['"])(.*)\1$/, "$2");

// Only the block-style Compose fields used in this lesson are supported.
// Fail on unsupported input instead of silently deploying unrelated defaults.
function parseServices(source: string, en: boolean) {
  const services: Service[] = [];
  const volumes = new Set<string>();
  const mounts = new Set<string>();
  let section = "";
  let field = "";
  let service: Service | undefined;
  for (const [i, raw] of source.split("\n").entries()) {
    const line = raw.replace(/\s+#.*$/, "").trimEnd();
    if (!line || line.startsWith("#") || /^version:/.test(line)) continue;
    if (line === "services:" || line === "volumes:") {
      section = line;
      service = undefined;
      field = "";
      continue;
    }
    const key = /^  ([\w.-]+):(?:\s*\{\})?$/.exec(line);
    if (key && section === "volumes:") { volumes.add(key[1]); continue; }
    if (key && section === "services:" && !services.some(s => s.name === key[1])) {
      service = { name: key[1], image: "", options: [] };
      services.push(service);
      field = "";
      continue;
    }
    const property = /^    (ports|volumes|environment):$/.exec(line);
    if (service && property) { field = property[1]; continue; }
    if (service && /^    image: +\S+$/.test(line)) {
      service.image = unquote(line.slice(10));
      field = "";
      continue;
    }
    const item = /^      - +(.+)$/.exec(line);
    if (service && item && (field === "volumes" || field === "ports")) {
      const value = unquote(item[1]);
      if (field === "volumes" && /^[\w.-]+:\/\S+$/.test(value)) {
        mounts.add(value.split(":")[0]);
        service.options.push("-v", value);
        continue;
      }
      if (field === "ports" && /^\d+:\d+$/.test(value)) {
        service.options.push("-p", value);
        continue;
      }
    }
    if (service && field === "environment") {
      const pair = item ? /^(\w+)=(.+)$/.exec(unquote(item[1])) : /^      (\w+): *(.*)$/.exec(line);
      if (pair && !/["']/.test(unquote(pair[2]))) {
        service.options.push("-e", `"${pair[1]}=${unquote(pair[2])}"`);
        continue;
      }
    }
    throw new Error((en ? "Invalid or unsupported Compose line " : "Linha inválida ou incompatível com o Compose do lab ") + (i + 1));
  }
  if (!services.length) throw new Error(en ? "No services found" : "Nenhum serviço encontrado");
  for (const svc of services) {
    if (!/^[\w./-]+(?::[\w.-]+)?$/.test(svc.image)) throw new Error(svc.name + (en ? " needs an image" : " precisa de uma imagem"));
  }
  for (const name of mounts) {
    if (!volumes.has(name)) throw new Error((en ? "Undeclared volume " : "Volume não declarado ") + name);
  }
  return services;
}

export function runCompose(s: State, sub: string, en: boolean): { state: State; lines: Line[] } {
  const lines: Line[] = [];
  const out = (text: string) => lines.push({ type: "out", text } as const);
  const error = (text: string) => ({ state: s, lines: [{ type: "err", text } as const] });
  const owned = s.containers.filter(c => c.composeService);
  if (sub === "ps") {
    out("NAME            IMAGE              STATUS    PORTS");
    if (!owned.length) out(en ? DOCKER_SIM_EN.terminal.nothingRunningCompose : "(nenhum serviço do projeto)");
    owned.forEach(c => out(`${c.name.padEnd(16)}${c.imageRef.padEnd(19)}${c.status.padEnd(10)}${c.ports.map(p => p.host + "->" + p.container).join(",") || "—"}`));
    return { state: { ...s, _composePs: owned.length > 0 && owned.every(c => c.status === "running") }, lines };
  }
  if (sub === "logs" || sub === "logs -f") {
    owned.forEach(c => c.logs.forEach(line => out(c.composeService + " | " + line)));
    return { state: s, lines };
  }
  if (sub === "down") {
    if (!s.composeUp) return error(en ? DOCKER_SIM_EN.terminal.composeNotRunning : "Compose não está rodando");
    owned.forEach(c => out("Removing " + c.name));
    const containers = s.containers.filter(c => !c.composeService);
    const busy = containers.some(c => networksOf(c).includes("proj_default"));
    const networks = s.networks.filter(n => busy || n.name !== "proj_default");
    return { state: { ...s, containers, networks, composeUp: false, _composePs: false }, lines };
  }
  if (!/^up(?: -d| --detach)?$/.test(sub)) return error(en ? DOCKER_SIM_EN.terminal.unsupportedComposeCmd(sub) : "Comando Compose não suportado");
  if (!s.composeFile.trim()) return error(en ? DOCKER_SIM_EN.terminal.noComposeFile : "docker-compose.yml não encontrado");
  let services: Service[];
  try { services = parseServices(s.composeFile, en); }
  catch (e) { return error((e as Error).message); }

  // Stage every change locally. An invalid service leaves the previous project intact.
  let next = s.networks.some(n => n.name === "proj_default") ? s : runDocker(s, "docker network create proj_default", en).state;
  const commands = services.map(svc => ["docker run -d --network proj_default --name", "proj_" + svc.name + "_1", ...svc.options, svc.image].join(" "));
  next = { ...next, containers: next.containers.filter(c => !c.composeService || (c.status === "running" && commands.includes(c.composeCommand!))) };
  for (const [i, service] of services.entries()) {
    if (next.containers.some(c => c.composeCommand === commands[i])) {
      out(service.name + " · running");
      continue;
    }
    const result = runDocker(next, commands[i], en);
    if (result.failed) return { state: s, lines: result.lines };
    next = result.state;
    const container = next.containers[next.containers.length - 1];
    container.composeService = service.name;
    container.composeCommand = commands[i];
    out(`${container.name} · ${container.status}`);
  }
  return { state: { ...next, composeUp: true, composeProject: "proj", _composeWasUp: true, _composePs: false }, lines };
}
