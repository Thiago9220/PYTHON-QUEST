import { DOCKER_SIM_EN } from "./i18n/docker_en";

export type Line = { type: "in" | "out" | "ok" | "err" | "info"; text: string };

export interface Image {
  name: string;
  tag: string;
  id: string;
  size: string;
  builtFromDockerfile?: boolean;
  layers?: string[];
  multiStage?: boolean;
  defaultEnv?: Record<string, string>;
  exposedPort?: number;
}

export interface Container {
  composeService?: string;
  composeCommand?: string;
  id: string;
  imageRef: string;
  name: string;
  command: string;
  status: "running" | "stopped";
  ports: { host: number; container: number }[];
  volumes: { host: string; container: string }[];
  env: Record<string, string>;
  network: string;
  extraNetworks?: string[];
  exitCode?: number;
  files?: Record<string, string>;
  workdir?: string;
  autoRemove?: boolean;
  restartPolicy?: "no" | "always" | "on-failure" | "unless-stopped";
  createdAt: number;
  logs: string[];
}

export interface Volume {
  files?: Record<string, string>;
  name: string;
  driver: string;
  mountpoint: string;
  createdAt: number;
}

export interface Network {
  id: string;
  name: string;
  driver: string;
  scope: string;
  createdAt: number;
}

export interface State {
  _composeWasUp?: boolean;
  _composePs?: boolean;
  _curled?: boolean;
  _listed?: boolean;
  _listedAll?: boolean;
  registry: Image[];
  images: Image[];
  containers: Container[];
  volumes: Volume[];
  networks: Network[];
  dockerfile: string;
  composeFile: string;
  composeUp: boolean;
  composeProject: string;
  loggedIn?: string;
  buildAnimation?: { steps: string[]; isMultiStage: boolean; finalSize: string; ts: number };
}

export const randId = () => Math.random().toString(16).slice(2, 14);

export const longestCommonPrefix = (arr: string[]): string => {
  if (!arr.length) return "";
  let prefix = arr[0];
  for (let i = 1; i < arr.length; i++) {
    while (!arr[i].startsWith(prefix)) {
      prefix = prefix.slice(0, -1);
      if (!prefix) return "";
    }
  }
  return prefix;
};

// Completions contextuais — o que sugerir depende do que já está digitado e do estado real.
export const computeCompletions = (input: string, s: State): string[] => {
  const trimmed = input;
  const ends = trimmed.endsWith(" ");
  const tokens = trimmed.split(/\s+/).filter(Boolean);
  const last = ends ? "" : (tokens[tokens.length - 1] ?? "");
  const head = ends ? tokens.join(" ") : tokens.slice(0, -1).join(" ");

  const containerNames = (s.containers as Container[]).map((c) => c.name);
  const runningNames = (s.containers as Container[]).filter((c) => c.status === "running").map((c) => c.name);
  const stoppedNames = (s.containers as Container[]).filter((c) => c.status === "stopped").map((c) => c.name);
  const localImages = (s.images as Image[]).map((i) => `${i.name}:${i.tag}`);
  const registryImages = (s.registry as Image[]).map((i) => `${i.name}:${i.tag}`);
  const volumeNames = (s.volumes as Volume[]).map((v) => v.name);
  const networkNames = (s.networks as Network[]).map((n) => n.name);

  const suggestFor = (pool: string[], prefix: string) =>
    pool.filter((x) => x.startsWith(prefix)).map((x) => `${head} ${x}`.trim());

  // Casos contextuais: head === comando que espera um alvo
  if (head === "docker stop" || head === "docker restart" || head === "docker pause") return suggestFor(runningNames, last);
  if (head === "docker start") return suggestFor(stoppedNames, last);
  if (head === "docker rm" || head === "docker rm -f") return suggestFor(containerNames, last);
  if (head === "docker logs" || head === "docker logs -f" || head === "docker logs --follow") return suggestFor(runningNames.concat(stoppedNames), last);
  if (head === "docker inspect") return suggestFor([...containerNames, ...localImages], last);
  if (head === "docker port") return suggestFor(containerNames, last);
  if (head === "docker exec" || head === "docker exec -it" || head === "docker exec -i" || head === "docker exec -t") return suggestFor(runningNames, last);
  if (head === "docker rmi") return suggestFor(localImages, last);
  if (head === "docker pull") return suggestFor(registryImages, last);
  if (head === "docker push" || head === "docker history" || head === "docker tag") return suggestFor(localImages, last);
  if (/^docker tag \S+$/.test(head)) return suggestFor(localImages, last);

  // volume / network subcommands
  if (head === "docker volume rm" || head === "docker volume inspect") return suggestFor(volumeNames, last);
  if (head === "docker network rm" || head === "docker network inspect") return suggestFor(networkNames.filter((n) => !["bridge", "host", "none"].includes(n)), last);
  if (head === "docker network connect" || head === "docker network disconnect") return suggestFor(networkNames, last);
  if (/^docker network (connect|disconnect) \S+$/.test(head)) return suggestFor(containerNames, last);
  if (head === "docker volume") return suggestFor(["ls", "create", "rm", "inspect", "prune"], last);
  if (head === "docker network") return suggestFor(["ls", "create", "rm", "inspect", "connect", "disconnect", "prune"], last);

  if (head === "docker run" || /^docker run(\s+-[^\s]+)*$/.test(head)) return suggestFor(localImages.concat(registryImages), last);
  if (/--network$/.test(head)) return suggestFor(networkNames, last);

  // Caso geral: completar comando
  const baseCompletions = [
    "docker pull ", "docker images", "docker ps", "docker ps -a", "docker port ",
    "docker run -d ", "docker run -d -p 8080:80 ", "docker run -d --name ",
    "docker run -d -e ", "docker run -d --network ", "docker run -d --rm ",
    "docker stop ", "docker start ", "docker restart ", "docker rm ", "docker rm -f ", "docker rmi ",
    "docker logs ", "docker logs -f ", "docker inspect ", "docker exec -it ",
    "docker build -t meuapp .",
    "docker volume ls", "docker volume create ", "docker volume rm ", "docker volume inspect ", "docker volume prune",
    "docker network ls", "docker network create ", "docker network rm ", "docker network inspect ",
    "docker network connect ", "docker network disconnect ",
    "docker tag ", "docker push ", "docker history ", "docker login ",
    "docker stats", "docker system prune", "docker system prune -a", "docker system df",
    "docker-compose up -d", "docker-compose down", "docker-compose ps",
    "curl localhost:8080",
    "help", "clear", "reset",
  ];
  return baseCompletions.filter((c) => c.startsWith(trimmed));
};
const randName = () => {
  const a = ["happy", "brave", "clever", "eager", "fierce", "gentle", "jolly", "kind", "lucky", "merry"];
  const b = ["einstein", "tesla", "curie", "darwin", "newton", "lovelace", "turing", "hopper", "knuth", "ritchie"];
  return `${a[Math.floor(Math.random() * a.length)]}_${b[Math.floor(Math.random() * b.length)]}`;
};

export const REGISTRY_BASE: Image[] = [
  { name: "nginx", tag: "latest", id: randId(), size: "142MB" },
  { name: "nginx", tag: "alpine", id: randId(), size: "23MB" },
  { name: "node", tag: "20", id: randId(), size: "996MB" },
  { name: "node", tag: "20-alpine", id: randId(), size: "150MB" },
  { name: "node", tag: "20-slim", id: randId(), size: "240MB" },
  { name: "python", tag: "3.12", id: randId(), size: "1.02GB" },
  { name: "python", tag: "3.12-alpine", id: randId(), size: "55MB" },
  { name: "postgres", tag: "16", id: randId(), size: "425MB" },
  { name: "redis", tag: "7", id: randId(), size: "117MB" },
  { name: "redis", tag: "7-alpine", id: randId(), size: "32MB" },
  { name: "alpine", tag: "latest", id: randId(), size: "7MB" },
];

const DEFAULT_NETWORKS: Network[] = [
  { id: "br0bridge001", name: "bridge", driver: "bridge", scope: "local", createdAt: Date.now() },
  { id: "ho0host00001", name: "host", driver: "host", scope: "local", createdAt: Date.now() },
  { id: "no0none00001", name: "none", driver: "null", scope: "local", createdAt: Date.now() },
];

const BUILTIN_NETWORKS = ["bridge", "host", "none"];
export const isBuiltinNetwork = (name: string) => BUILTIN_NETWORKS.includes(name);

export const baseState = (): State => ({
  registry: [...REGISTRY_BASE],
  images: [],
  containers: [],
  volumes: [],
  networks: [...DEFAULT_NETWORKS],
  dockerfile: "",
  composeFile: "",
  composeUp: false,
  composeProject: "",
});

export function findContainer(s: State, ref: string) {
  const matches = s.containers.filter(c => c.id.startsWith(ref));
  return s.containers.find(c => c.name === ref) ?? (matches.length === 1 ? matches[0] : undefined);
}

export const networksOf = (c: Container) => [c.network, ...(c.extraNetworks ?? [])].filter(Boolean);
const commonNetwork = (a: Container, b: Container) =>
  networksOf(a).find(net => !isBuiltinNetwork(net) && networksOf(b).includes(net));

function endpoint(s: State, c: Container, network: string) {
  const subnet = 17 + s.networks.filter(n => n.driver === "bridge").findIndex(n => n.name === network);
  return `172.${subnet}.0.${(parseInt(c.id.slice(0, 4), 16) % 250) + 2}`;
}

export function portOwner(s: State, port: number) {
  return s.containers.find(c => c.status === "running" && c.ports.some(p => p.host === port));
}

export function listener(c: Container) {
  if (c.command !== "(default)") return undefined;
  switch (c.imageRef.split(":")[0]) {
    case "nginx": return 80;
    case "docas/api": return 8000;
    case "postgres": return 5432;
    case "redis": return 6379;
  }
}

// Files belong either to the writable layer or to a mounted named volume.
// No paths or processes on the player's machine are accessed.
function fileSlot(s: State, c: Container, path: string) {
  const mount = c.volumes.filter(v => path.startsWith(v.container + "/"))
    .sort((a, b) => b.container.length - a.container.length)[0];
  const volume = mount && s.volumes.find(v => v.name === mount.host);
  return volume ? { owner: volume, key: path.slice(mount.container.length) } : { owner: c, key: path };
}

export function readFile(s: State, c: Container, path: string) {
  const { owner, key } = fileSlot(s, c, path);
  return owner.files?.[key];
}

function writeFile(s: State, c: Container, path: string, value: string) {
  const { owner, key } = fileSlot(s, c, path);
  owner.files = { ...owner.files, [key]: value };
}

export const pgRoot = "/var/lib/postgresql/data";
function boot(s: State, c: Container) {
  c.status = "running";
  c.exitCode = 0;
  if (listener(c) === 5432) {
    if (!readFile(s, c, pgRoot + "/PG_VERSION")) {
      if (!c.env.POSTGRES_PASSWORD) {
        c.status = "stopped";
        c.exitCode = 1;
        c.logs.push("Error: Database is uninitialized and superuser password is not specified.",
          "Set POSTGRES_PASSWORD to a non-empty value.");
        return;
      }
      writeFile(s, c, pgRoot + "/PG_VERSION", "16");
      writeFile(s, c, pgRoot + "/database", c.env.POSTGRES_DB || "postgres");
    }
    c.logs.push("database system is ready to accept connections");
  } else if (listener(c)) {
    c.logs.push(`Listening on 0.0.0.0:${listener(c)}`);
  }
}

const parseRunArgs = (args: string): {
  detach: boolean; name?: string;
  ports: { host: number; container: number }[];
  volumes: { host: string; container: string }[];
  env: Record<string, string>;
  network?: string;
  workdir?: string;
  autoRemove: boolean;
  restartPolicy?: Container["restartPolicy"];
  image: string; command: string;
} | null => {
  const tokens = (args.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? [])
    .map(t => t.replace(/^(['"])(.*)\1$/, "$2"));
  let detach = false;
  let name: string | undefined;
  let network: string | undefined;
  let workdir: string | undefined;
  let autoRemove = false;
  let restartPolicy: Container["restartPolicy"] | undefined;
  const env: Record<string, string> = {};
  const ports: { host: number; container: number }[] = [];
  const volumes: { host: string; container: string }[] = [];
  let image = "";
  let cmd: string[] = [];
  const stripQuotes = (s: string) => s.replace(/^"(.*)"$/, "$1");
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (image) { cmd.push(t); continue; }
    if (["--name", "--network", "--net", "-w", "--workdir", "-e", "--env", "--restart"].includes(t) && !tokens[i + 1]) return null;
    if (t === "-d" || t === "--detach") detach = true;
    else if (t === "--rm") autoRemove = true;
    else if (t === "-it" || t === "-ti" || t === "-i" || t === "-t") { /* ignorar — modo interativo */ }
    else if (t === "--name") name = tokens[++i];
    else if (t.startsWith("--name=")) name = t.slice(7);
    else if (t.startsWith("--network=")) network = t.slice(10);
    else if (t === "--network" || t === "--net") network = tokens[++i];
    else if (t === "-w" || t === "--workdir") workdir = tokens[++i];
    else if (t.startsWith("--restart=")) restartPolicy = t.slice(10) as any;
    else if (t === "--restart") restartPolicy = tokens[++i] as any;
    else if (t === "-e" || t === "--env") {
      const kv = stripQuotes(tokens[++i] ?? "");
      const eq = kv.indexOf("=");
      if (eq > 0) env[kv.slice(0, eq)] = kv.slice(eq + 1);
    } else if (t.startsWith("-e=") || t.startsWith("--env=")) {
      const kv = stripQuotes(t.slice(t.indexOf("=") + 1));
      const eq = kv.indexOf("=");
      if (eq > 0) env[kv.slice(0, eq)] = kv.slice(eq + 1);
    } else if (t === "--env-file") {
      i++; // path ignorado — em sim, fingimos que carregou
    } else if (t === "-p" || t === "--publish") {
      const v = tokens[++i];
      if (!v || !/^\d+:\d+$/.test(v)) return null;
      const [h, c] = v.split(":").map(Number);
      if (h < 1 || h > 65535 || c < 1 || c > 65535 || ports.some(p => p.host === h)) return null;
      ports.push({ host: h, container: c });
    } else if (t === "-v" || t === "--volume") {
      const v = tokens[++i];
      if (!v || !/^[^:]+:\/[^:]*$/.test(v)) return null;
      const [h, c] = v.split(":");
      volumes.push({ host: h, container: c });
    } else if (t.startsWith("-")) return null;
    else image = t;
  }
  if (!image || (name !== undefined && !/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(name))) return null;
  return { detach, name, ports, volumes, env, network, workdir, autoRemove, restartPolicy, image, command: cmd.join(" ") || "(default)" };
};

const execDocker = (s: State, args: string, isEn: boolean, io: { out: (x: string) => void; err: (x: string) => void; info: (x: string) => void }): State | null => {
  const next: State = JSON.parse(JSON.stringify(s));

  // pull
  const pullMatch = args.match(/^pull\s+(\S+)$/);
  if (pullMatch) {
    const ref = pullMatch[1];
    const [name, tag = "latest"] = ref.split(":");
    const remote = s.registry.find((i) => i.name === name && i.tag === tag);
    if (!remote) { io.err(`Error: image '${ref}' not found in registry`); return null; }
    if (s.images.some((i) => i.name === name && i.tag === tag)) { io.out(`${name}:${tag} already up to date`); return null; }
    next.images.push({ ...remote });
    io.out(`Using default tag: ${tag}`);
    io.out(`${tag}: Pulling from library/${name}`);
    io.out(`Pulled image: ${name}:${tag} (${remote.size}, id: ${remote.id.slice(0, 12)})`);
    return next;
  }

  if (args === "images") {
    io.out("REPOSITORY        TAG       IMAGE ID       SIZE");
    if (!s.images.length) io.out(isEn ? DOCKER_SIM_EN.terminal.noLocalImages : "(nenhuma imagem local)");
    s.images.forEach((i) => io.out(`${i.name.padEnd(18)}${i.tag.padEnd(10)}${i.id.slice(0, 12).padEnd(15)}${i.size}`));
    const hasFat = s.images.some((i) => i.name === "node" && i.tag === "20");
    const hasAlpine = s.images.some((i) => i.name === "node" && /alpine/.test(i.tag));
    if (hasFat && hasAlpine) (next as any)._comparedSizes = true;
    return next;
  }

  // ps
  const psMatch = args.match(/^ps(\s+(?:-a|--all))?$/);
  if (psMatch) {
    const all = !!psMatch[1];
    const list = all ? s.containers : s.containers.filter((c) => c.status === "running");
    io.out("CONTAINER ID   IMAGE                 STATUS      PORTS              NAME");
    if (!list.length) io.out(isEn ? DOCKER_SIM_EN.terminal.noContainers : "(nenhum container)");
    list.forEach((c) => {
      const ports = c.ports.map((p) => `${p.host}->${p.container}/tcp`).join(", ") || "—";
      const status = c.status === "running" ? "Up" : `Exited (${c.exitCode ?? 0})`;
      io.out(`${c.id.slice(0, 12).padEnd(15)}${c.imageRef.padEnd(22)}${status.padEnd(12)}${ports.padEnd(19)}${c.name}`);
    });
    next._listed = list.some(c => c.status === "running");
    next._listedAll = all;
    return next;
  }

  const portMatch = args.match(/^port\s+(\S+)$/);
  if (portMatch) {
    const c = findContainer(s, portMatch[1]);
    if (!c) { io.err(`No such container: ${portMatch[1]}`); return null; }
    c.ports.forEach(p => io.out(`${p.container}/tcp -> 0.0.0.0:${p.host}`));
    return next;
  }

  // run
  if (args.startsWith("run ") || args === "run") {
    const parsed = parseRunArgs(args.slice(3).trim());
    if (!parsed) {
      io.err(isEn ? "Check docker run [-p HOST:PORT] [-v NAME:/path] IMAGE [COMMAND]" : "Confira docker run [-p HOST:PORTA] [-v NOME:/caminho] IMAGEM [COMANDO]");
      return null;
    }
    const conflict = parsed.ports.find(p => portOwner(s, p.host));
    if (conflict) { io.err(`Bind for 0.0.0.0:${conflict.host} failed: port is already allocated`); return null; }
    const [imgName, imgTag = "latest"] = parsed.image.split(":");
    let img = s.images.find((i) => i.name === imgName && i.tag === imgTag);
    if (!img) {
      const remote = s.registry.find((i) => i.name === imgName && i.tag === imgTag);
      if (!remote) { io.err(`Unable to find image '${parsed.image}' locally and not in registry`); return null; }
      io.out(`Unable to find image '${parsed.image}' locally`);
      io.out(`${imgTag}: Pulling from library/${imgName}`);
      next.images.push({ ...remote });
      img = remote;
    }
    const id = randId();
    const name = parsed.name ?? randName();
    if (s.containers.some((c) => c.name === name)) { io.err(isEn ? DOCKER_SIM_EN.terminal.conflictContainerName(name) : `Conflict: container name '${name}' já em uso`); return null; }
    // Validar network: deve existir
    const targetNet = parsed.network ?? "bridge";
    if (!s.networks.some((n) => n.name === targetNet)) {
      io.err(`Error response from daemon: network ${targetNet} not found`);
      return null;
    }
    // Auto-criar volume nomeado se -v <nome>:<path> e nome não existe ainda (comportamento real do Docker)
    parsed.volumes.forEach((vol) => {
      const isNamed = !vol.host.startsWith("/") && !vol.host.startsWith(".") && !vol.host.includes("\\");
      if (isNamed && !next.volumes.some((v) => v.name === vol.host)) {
        next.volumes.push({
          name: vol.host, driver: "local",
          mountpoint: `/var/lib/docker/volumes/${vol.host}/_data`,
          createdAt: Date.now(),
        });
      }
    });
    // Mesclar env: ENV do Dockerfile (defaults da imagem) + -e (override)
    const mergedEnv = { ...(img.defaultEnv ?? {}), ...parsed.env };
    const container: Container = {
      id, name, imageRef: `${imgName}:${imgTag}`, command: parsed.command,
      status: "running", ports: parsed.ports, volumes: parsed.volumes,
      env: mergedEnv, network: targetNet,
      workdir: parsed.workdir, autoRemove: parsed.autoRemove, restartPolicy: parsed.restartPolicy,
      createdAt: Date.now(),
      logs: [`[${new Date().toISOString()}] Started container from ${imgName}:${imgTag}${parsed.network ? ` on network ${parsed.network}` : ""}`],
    };
    boot(next, container);
    if (!container.autoRemove || container.status === "running") next.containers.push(container);
    io.out(parsed.detach ? id : (isEn ? DOCKER_SIM_EN.terminal.runningForeground(id) : `${id}\n(running in foreground — Ctrl+C para sair)`));
    return next;
  }

  // stop
  const stopMatch = args.match(/^stop\s+(\S+)$/);
  if (stopMatch) {
    const c = findContainer(s, stopMatch[1]);
    if (!c) { io.err(`No such container: ${stopMatch[1]}`); return null; }
    if (c.autoRemove) {
      next.containers = next.containers.filter((x) => x.id !== c.id);
      io.out(c.name);
      io.info(isEn ? DOCKER_SIM_EN.terminal.autoRemoved(c.name) : `(--rm: container '${c.name}' removido automaticamente)`);
      return next;
    }
    const idx = next.containers.findIndex((x) => x.id === c.id);
    if (c.status === "running") next.containers[idx].status = "stopped";
    io.out(c.name);
    return next;
  }

  const startMatch = args.match(/^(start|restart)\s+(\S+)$/);
  if (startMatch) {
    const c = findContainer(next, startMatch[2]);
    if (!c) { io.err(`No such container: ${startMatch[2]}`); return null; }
    const conflict = c.ports.find(p => {
      const owner = portOwner(s, p.host);
      return owner && owner.id !== c.id;
    });
    if (conflict) { io.err(`Bind for 0.0.0.0:${conflict.host} failed: port is already allocated`); return null; }
    if (startMatch[1] === "restart" || c.status === "stopped") boot(next, c);
    io.out(c.name);
    return next;
  }

  // rm
  const rmMatch = args.match(/^rm\s+(-f\s+)?(\S+)$/);
  if (rmMatch) {
    const force = !!rmMatch[1];
    const c = findContainer(s, rmMatch[2]);
    if (!c) { io.err(`No such container: ${rmMatch[2]}`); return null; }
    if (c.status === "running" && !force) { io.err(isEn ? DOCKER_SIM_EN.terminal.cannotRemoveRunning(c.name) : `Cannot remove running container ${c.name}. Pare antes ou use -f.`); return null; }
    next.containers = next.containers.filter((x) => x.id !== c.id);
    io.out(c.name);
    return next;
  }

  // rmi
  const rmiMatch = args.match(/^rmi\s+(\S+)$/);
  if (rmiMatch) {
    const ref = rmiMatch[1];
    const [n, t = "latest"] = ref.split(":");
    const img = s.images.find((i) => i.name === n && i.tag === t);
    if (!img) { io.err(`No such image: ${ref}`); return null; }
    if (s.containers.some((c) => c.imageRef === `${n}:${t}`)) { io.err(isEn ? DOCKER_SIM_EN.terminal.imageInUse(ref) : `Image ${ref} está em uso por containers — remova-os primeiro`); return null; }
    next.images = next.images.filter((i) => !(i.name === n && i.tag === t));
    io.out(`Untagged: ${n}:${t}\nDeleted: ${img.id.slice(0, 12)}`);
    return next;
  }

  // logs (com -f / --follow)
  const logsMatch = args.match(/^logs\s+(?:(-f|--follow|--tail\s+\d+)\s+)?(\S+)$/);
  if (logsMatch) {
    const flag = logsMatch[1];
    const c = findContainer(s, logsMatch[2]);
    if (!c) { io.err(`No such container: ${logsMatch[2]}`); return null; }
    const count = flag?.startsWith("--tail") ? Number(flag.split(/\s+/)[1]) : c.logs.length;
    if (count) c.logs.slice(-count).forEach((l) => io.out(l));
    if (flag === "-f" || flag === "--follow") {
      io.info(isEn ? DOCKER_SIM_EN.terminal.followingLogs : "[seguindo logs em tempo real — Ctrl+C para sair (simulado)]");
    }
    if (c.name === "site_quebrado") (next as any)._loggedSiteQuebrado = true;
    return next;
  }

  // inspect (container ou imagem)
  const inspectMatch = args.match(/^inspect\s+(\S+)$/);
  if (inspectMatch) {
    const ref = inspectMatch[1];
    const c = findContainer(s, ref);
    if (c) {
      const portsObj: any = {};
      c.ports.forEach((p) => { portsObj[`${p.container}/tcp`] = [{ HostIp: "0.0.0.0", HostPort: String(p.host) }]; });
      const mounts = c.volumes.map((v) => ({
        Type: v.host.includes("/") ? "bind" : "volume",
        Source: v.host, Destination: v.container, Mode: "rw", RW: true,
      }));
      const data = [{
        Id: c.id,
        Name: `/${c.name}`,
        Image: c.imageRef,
        State: { Status: c.status === "stopped" ? "exited" : "running", ExitCode: c.exitCode ?? 0, Running: c.status === "running", StartedAt: new Date(c.createdAt).toISOString() },
        Config: {
          Image: c.imageRef,
          Cmd: c.command === "(default)" ? null : c.command.split(" "),
          WorkingDir: c.workdir ?? "",
          Env: Object.entries(c.env).map(([k, v]) => `${k}=${v}`),
        },
        NetworkSettings: {
          Networks: Object.fromEntries(networksOf(c).map(n => [n, { IPAddress: c.status === "running" ? endpoint(s, c, n) : "" }])),
          Ports: portsObj,
        },
        Mounts: mounts,
      }];
      JSON.stringify(data, null, 2).split("\n").forEach((line) => io.out(line));
      if (c.name === "site_quebrado") (next as any)._inspectedSiteQuebrado = true;
      if (c.name === "db" && Object.keys(c.env).length > 0) (next as any)._inspectedEnvDb = true;
      return next;
    }
    const [n, t = "latest"] = ref.split(":");
    const img = s.images.find((i) => i.name === n && i.tag === t);
    if (img) {
      const data = [{
        Id: `sha256:${img.id}`,
        RepoTags: [`${img.name}:${img.tag}`],
        Size: img.size,
        BuiltFromDockerfile: !!img.builtFromDockerfile,
      }];
      JSON.stringify(data, null, 2).split("\n").forEach((line) => io.out(line));
      return null;
    }
    io.err(`Error: No such object: ${ref}`);
    return null;
  }

  // exec
  const execShellMatch = args.match(/^exec\s+(?:-it\s+|-i\s+|-t\s+)?(\S+)\s+(sh|bash|\/bin\/sh|\/bin\/bash)$/);
  if (execShellMatch) {
    const c = findContainer(s, execShellMatch[1]);
    if (!c) { io.err(`No such container: ${execShellMatch[1]}`); return null; }
    if (c.status !== "running") { io.err(`Error response from daemon: container ${c.name} is not running`); return null; }
    io.info(isEn ? DOCKER_SIM_EN.terminal.openingShell(c.name) : `[abrindo shell em '${c.name}' — sessão simulada]`);
    io.out(`/ # _`);
    io.info(isEn ? DOCKER_SIM_EN.terminal.execTip(c.name) : `(dica: 'docker exec ${c.name} <cmd>' executa um único comando — ex: 'docker exec ${c.name} env')`);
    return null;
  }
  const execMatch = args.match(/^exec\s+(?:-it\s+|-i\s+|-t\s+)?(\S+)\s+(.+)$/);
  if (execMatch) {
    const c = findContainer(s, execMatch[1]);
    if (!c) { io.err(`No such container: ${execMatch[1]}`); return null; }
    if (c.status !== "running") { io.err(`Error response from daemon: container ${c.name} is not running`); return null; }
    const command = execMatch[2].trim();
    const write = command.match(/^sh -c (["'])echo ([\w.-]+)\s*>\s*(\/[\w./-]+)\1$/);
    if (write) {
      writeFile(next, findContainer(next, c.name)!, write[3], write[2]);
      return next;
    }
    if (/^pg_isready(?: -U \w+)?(?: -d \w+)?$/.test(command) && listener(c) === 5432) {
      io.out("/var/run/postgresql:5432 - accepting connections");
      return next;
    }
    const request = command.match(/^wget -qO- http:\/\/([\w.-]+)(?::(\d+))?\/?$/);
    if (request) {
      const target = s.containers.find(x => x.name === request[1] && x.status === "running");
      if (!target || !commonNetwork(c, target)) io.err(`wget: bad address '${request[1]}'`);
      else if (listener(target) !== 80 || Number(request[2] ?? 80) !== 80) io.err("wget: connection refused");
      else io.out("<h1>Welcome to nginx!</h1>");
      return next;
    }
    if (command === "ls" || command === "ls /") io.out("bin  dev  etc  home  lib  opt  proc  root  sbin  tmp  usr  var");
    else if (command === "ls /app") io.out("package.json  node_modules  server.js");
    else if (command.startsWith("echo ")) io.out(command.slice(5).replace(/["']/g, ""));
    else if (command === "whoami") io.out("root");
    else if (command === "pwd") io.out(c.workdir || "/");
    else if (command === "uname -a") io.out("Linux container 5.15.0 #1 SMP x86_64 GNU/Linux");
    else if (command === "env") {
      const entries = Object.entries(c.env);
      if (!entries.length) io.out("PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin\nHOSTNAME=" + c.id.slice(0, 12));
      else entries.forEach(([k, v]) => io.out(`${k}=${v}`));
      if (c.name === "db" && entries.length > 0) (next as any)._execEnvSeen = true;
    }
    else if (command === "ps" || command === "ps aux") {
      io.out("  PID USER       TIME  COMMAND");
      io.out("    1 root       0:00  " + (c.command === "(default)" ? "/docker-entrypoint.sh" : c.command));
      io.out("   42 root       0:00  ps");
    }
    else if (command.startsWith("cat ")) {
      const file = command.slice(4).trim();
      const data = readFile(s, c, file);
      if (data !== undefined) io.out(data);
      else if (file === "/etc/hostname") io.out(c.id.slice(0, 12));
      else if (file === "/etc/os-release") io.out('PRETTY_NAME="Alpine Linux v3.19"\nID=alpine\nVERSION_ID=3.19.1');
      else io.err(`cat: can't open '${file}': No such file or directory`);
    }
    else if (command.startsWith("ping ") || command.startsWith("ping -c")) {
      // ping <host> — resolução por DNS interna do Docker funciona apenas em networks customizadas
      const targetName = command.replace(/^ping\s+(?:-c\s+\d+\s+)?/, "").trim();
      const target = s.containers.find((x) => x.name === targetName && x.status === "running");
      const shared = target && commonNetwork(c, target);
      if (!target) {
        io.err(`ping: bad address '${targetName}'`);
      } else if (!shared && target.network !== c.network) {
        io.err(isEn ? DOCKER_SIM_EN.terminal.pingDifferentNet(targetName, c.network, target.network) : `ping: bad address '${targetName}' — não está na mesma network ('${c.network}' vs '${target.network}')`);
      } else if (!shared) {
        io.err(isEn ? DOCKER_SIM_EN.terminal.pingBridgeOnly(targetName) : `ping: bad address '${targetName}' — DNS interno só funciona em networks customizadas (você está em 'bridge')`);
      } else {
        const ip = endpoint(s, target, shared);
        io.out(`PING ${targetName} (${ip}): 56 data bytes`);
        io.out(`64 bytes from ${ip}: seq=0 ttl=64 time=0.123 ms`);
        io.out(`64 bytes from ${ip}: seq=1 ttl=64 time=0.098 ms`);
        io.out(`--- ${targetName} ping statistics ---`);
        io.out(`2 packets transmitted, 2 packets received, 0% packet loss`);
        if (c.name === "app" && targetName === "db" && shared === "app-net") (next as any)._pingedDb = true;
      }
    }
    else io.out(isEn ? DOCKER_SIM_EN.terminal.simulatedCmd(command) : `(simulado) ${command}`);
    return next;
  }

  // build
  const buildMatch = args.match(/^build\s+-t\s+(\S+)\s+\.$/);
  if (buildMatch) {
    if (!s.dockerfile.trim()) { io.err(isEn ? DOCKER_SIM_EN.terminal.noDockerfile : "Erro: nenhum Dockerfile encontrado. Edite o arquivo primeiro."); return null; }
    const ref = buildMatch[1];
    const [n, t = "latest"] = ref.split(":");
    const lines = s.dockerfile.split("\n").map(l => l.trim()).filter(l => l && !l.startsWith("#"));
    const first = lines.find(line => !/^ARG\s/i.test(line));
    if (!first || !/^FROM\s+\S+/i.test(first)) {
      io.err(isEn ? "A build stage must start with FROM." : "Um estágio de build precisa começar com FROM.");
      return null;
    }
    io.out(`Sending build context to Docker daemon ...`);
    // Detectar multi-stage (FROM ... AS ...)
    const fromLines = lines.filter((l) => /^FROM\s/i.test(l.trim()));
    const stageNames = lines.filter((l) => /^FROM\s+\S+\s+AS\s+\S+/i.test(l.trim()))
      .map((l) => l.trim().match(/^FROM\s+\S+\s+AS\s+(\S+)/i)?.[1] ?? "");
    const isMultiStage = stageNames.length > 0 && fromLines.length > 1;
    // Última stage define a imagem de base (e portanto o tamanho)
    const lastFrom = fromLines[fromLines.length - 1];
    const finalStage = lines.lastIndexOf(lastFrom);
    const baseImageRef = lastFrom.trim().match(/^FROM\s+(\S+)/i)?.[1] ?? "node:20";
    const isAlpineBase = /alpine/i.test(baseImageRef);
    const isSlimBase = /slim/i.test(baseImageRef);
    // Parsear ENV e EXPOSE
    const defaultEnv: Record<string, string> = {};
    let exposedPort: number | undefined;
    let copyFromCount = 0;
    lines.forEach((l, i) => {
      const trimmed = l.trim();
      io.out(`Step ${i + 1}/${lines.length} : ${trimmed}`);
      if (i < finalStage) return;
      const envMatch = trimmed.match(/^ENV\s+(.+)$/i);
      if (envMatch) {
        const rest = envMatch[1];
        if (rest.includes("=")) {
          const pairs = rest.match(/(\w+)=("[^"]*"|\S+)/g) ?? [];
          pairs.forEach((p) => {
            const eq = p.indexOf("=");
            const k = p.slice(0, eq);
            const v = p.slice(eq + 1).replace(/^"|"$/g, "");
            defaultEnv[k] = v;
          });
        } else {
          const [k, ...vparts] = rest.split(/\s+/);
          defaultEnv[k] = vparts.join(" ").replace(/^"|"$/g, "");
        }
      }
      const exposeMatch = trimmed.match(/^EXPOSE\s+(\d+)/i);
      if (exposeMatch) exposedPort = Number(exposeMatch[1]);
      // COPY --from=<stage> indica multi-stage real (pega artefatos da stage anterior)
      if (/^COPY\s+--from=/i.test(trimmed)) copyFromCount++;
    });
    const id = randId();
    // Tamanho final calculado a partir da base + impacto multi-stage
    // Multi-stage com COPY --from corta TUDO que não for usado na última stage
    let baseSize = 287; // padrão para node:20
    if (isAlpineBase) baseSize = isMultiStage ? 50 : 150;
    else if (isSlimBase) baseSize = isMultiStage ? 130 : 240;
    else baseSize = isMultiStage && copyFromCount > 0 ? 200 : 287;
    const size = `${baseSize}MB`;
    next.images = next.images.filter((i) => !(i.name === n && i.tag === t));
    next.images.push({
      name: n, tag: t, id, size,
      builtFromDockerfile: true,
      layers: lines.slice(finalStage),
      multiStage: isMultiStage && copyFromCount > 0,
      defaultEnv: Object.keys(defaultEnv).length > 0 ? defaultEnv : undefined,
      exposedPort,
    });
    if (isMultiStage) {
      io.out(isEn ? DOCKER_SIM_EN.terminal.multiStageDetected(fromLines.length, copyFromCount) : `(multi-stage detectado: ${fromLines.length} stages, ${copyFromCount} COPY --from — imagem final enxuta)`);
    }
    if (isAlpineBase) io.out(isEn ? DOCKER_SIM_EN.terminal.alpineBase : `(base alpine: imagem ultra-leve — ótimo para produção)`);
    io.out(`Successfully built ${id.slice(0, 12)}`);
    io.out(`Successfully tagged ${n}:${t}`);
    // dispara animação visual de layers
    next.buildAnimation = {
      steps: lines.map((l) => l.trim()),
      isMultiStage,
      finalSize: size,
      ts: Date.now(),
    };
    return next;
  }

  // ===== docker volume * =====
  if (args === "volume ls" || args === "volume list") {
    io.out("DRIVER    VOLUME NAME");
    if (!s.volumes.length) io.out(isEn ? DOCKER_SIM_EN.terminal.noVolumes : "(nenhum volume)");
    s.volumes.forEach((v) => io.out(`${v.driver.padEnd(10)}${v.name}`));
    (next as any)._listedVolumes = true;
    return next;
  }
  const volCreateMatch = args.match(/^volume\s+create\s+(\S+)$/);
  if (volCreateMatch) {
    const vname = volCreateMatch[1];
    if (s.volumes.some((v) => v.name === vname)) { io.err(`Error: volume '${vname}' already exists`); return null; }
    next.volumes.push({ name: vname, driver: "local", mountpoint: `/var/lib/docker/volumes/${vname}/_data`, createdAt: Date.now() });
    io.out(vname);
    return next;
  }
  const volRmMatch = args.match(/^volume\s+rm\s+(\S+)$/);
  if (volRmMatch) {
    const vname = volRmMatch[1];
    const v = s.volumes.find((x) => x.name === vname);
    if (!v) { io.err(`Error: no such volume: ${vname}`); return null; }
    const inUse = s.containers.find((c) => c.volumes.some((vol) => vol.host === vname));
    if (inUse) { io.err(`Error response from daemon: remove ${vname}: volume is in use - [${inUse.id.slice(0, 12)}]`); return null; }
    next.volumes = next.volumes.filter((x) => x.name !== vname);
    io.out(vname);
    return next;
  }
  const volInspectMatch = args.match(/^volume\s+inspect\s+(\S+)$/);
  if (volInspectMatch) {
    const v = s.volumes.find((x) => x.name === volInspectMatch[1]);
    if (!v) { io.err(`Error: no such volume: ${volInspectMatch[1]}`); return null; }
    JSON.stringify([{ Name: v.name, Driver: v.driver, Mountpoint: v.mountpoint, CreatedAt: new Date(v.createdAt).toISOString(), Scope: "local" }], null, 2)
      .split("\n").forEach((line) => io.out(line));
    return null;
  }
  if (/^volume prune(?: -(?:a|f|af))?$/.test(args)) {
    if (!args.includes("-a")) { io.out("Total reclaimed space: 0B"); return next; }
    const used = new Set(s.containers.flatMap((c) => c.volumes.map((v) => v.host)));
    const removed = s.volumes.filter((v) => !used.has(v.name));
    next.volumes = s.volumes.filter((v) => used.has(v.name));
    io.out("Deleted Volumes:");
    removed.forEach((v) => io.out(v.name));
    io.out(`Total reclaimed space: ${removed.length * 50}MB`);
    return next;
  }

  // ===== docker network * =====
  if (args === "network ls" || args === "network list") {
    io.out("NETWORK ID     NAME              DRIVER    SCOPE");
    s.networks.forEach((n) => io.out(`${n.id.slice(0, 12).padEnd(15)}${n.name.padEnd(18)}${n.driver.padEnd(10)}${n.scope}`));
    return null;
  }
  const netCreateMatch = args.match(/^network\s+create\s+(?:--driver\s+(\S+)\s+)?(\S+)$/);
  if (netCreateMatch) {
    const driver = netCreateMatch[1] ?? "bridge";
    const nname = netCreateMatch[2];
    if (s.networks.some((n) => n.name === nname)) { io.err(`Error response from daemon: network with name ${nname} already exists`); return null; }
    const id = randId();
    next.networks.push({ id, name: nname, driver, scope: "local", createdAt: Date.now() });
    io.out(id);
    return next;
  }
  const netRmMatch = args.match(/^network\s+rm\s+(\S+)$/);
  if (netRmMatch) {
    const nname = netRmMatch[1];
    if (["bridge", "host", "none"].includes(nname)) { io.err(`Error response from daemon: ${nname} is a pre-defined network and cannot be removed`); return null; }
    const n = s.networks.find((x) => x.name === nname);
    if (!n) { io.err(`Error: No such network: ${nname}`); return null; }
    const attached = s.containers.some((c) => networksOf(c).includes(nname));
    if (attached) { io.err(`Error response from daemon: error while removing network: network ${nname} has active endpoints`); return null; }
    next.networks = next.networks.filter((x) => x.name !== nname);
    io.out(nname);
    return next;
  }
  const netInspectMatch = args.match(/^network\s+inspect\s+(\S+)$/);
  if (netInspectMatch) {
    const n = s.networks.find((x) => x.name === netInspectMatch[1]);
    if (!n) { io.err(`Error: No such network: ${netInspectMatch[1]}`); return null; }
    const containers: any = {};
    s.containers.filter((c) => networksOf(c).includes(n.name)).forEach((c) => {
      containers[c.id] = { Name: c.name, IPv4Address: endpoint(s, c, n.name) + "/16" };
    });
    JSON.stringify([{ Id: n.id, Name: n.name, Driver: n.driver, Scope: n.scope, Containers: containers, Created: new Date(n.createdAt).toISOString() }], null, 2)
      .split("\n").forEach((line) => io.out(line));
    if (n.name === "app-net") (next as any)._inspectedAppNet = true;
    return next;
  }
  const attach = args.match(/^network\s+(connect|disconnect)\s+(\S+)\s+(\S+)$/);
  if (attach) {
    const [, action, name, ref] = attach;
    const c = findContainer(next, ref);
    if (!next.networks.some(n => n.name === name)) { io.err("No such network: " + name); return null; }
    if (!c) { io.err("No such container: " + ref); return null; }
    const nets = networksOf(c);
    if (action === "connect") {
      if (nets.includes(name)) { io.err("Already connected: " + name); return null; }
      nets.push(name);
    } else {
      if (!nets.includes(name)) { io.err("Not connected: " + name); return null; }
      nets.splice(nets.indexOf(name), 1);
    }
    c.network = nets[0] ?? "";
    c.extraNetworks = nets.slice(1);
    return next;
  }
  if (args === "network prune" || args === "network prune -f") {
    const used = new Set(s.containers.flatMap(networksOf).concat(["bridge", "host", "none"]));
    const removed = s.networks.filter((n) => !used.has(n.name));
    next.networks = s.networks.filter((n) => used.has(n.name));
    io.out("Deleted Networks:");
    removed.forEach((n) => io.out(n.name));
    return next;
  }

  // ===== docker tag <src>[:tag] <dst>[:tag] =====
  const tagMatch = args.match(/^tag\s+(\S+)\s+(\S+)$/);
  if (tagMatch) {
    const [srcN, srcT = "latest"] = tagMatch[1].split(":");
    const [dstN, dstT = "latest"] = tagMatch[2].split(":");
    const src = s.images.find((i) => i.name === srcN && i.tag === srcT);
    if (!src) { io.err(`Error response from daemon: No such image: ${tagMatch[1]}`); return null; }
    // remove qualquer destino prévio com mesmo nome:tag (re-tag substitui)
    next.images = next.images.filter((i) => !(i.name === dstN && i.tag === dstT));
    next.images.push({ ...src, name: dstN, tag: dstT }); // mesmo id — alias
    return next;
  }

  // ===== docker login =====
  if (args === "login" || args.startsWith("login ")) {
    const userMatch = args.match(/^login(?:\s+(?:-u\s+)?(\S+))?/);
    const user = userMatch?.[1] ?? (isEn ? DOCKER_SIM_EN.terminal.defaultUser : "operador");
    io.out(`Login Succeeded`);
    io.info(`Logged in as: ${user}`);
    next.loggedIn = user;
    return next;
  }

  if (args === "logout") {
    io.out("Removing login credentials for https://index.docker.io/v1/");
    next.loggedIn = undefined;
    return next;
  }

  // ===== docker push <name>[:tag] =====
  const pushMatch = args.match(/^push\s+(\S+)$/);
  if (pushMatch) {
    const ref = pushMatch[1];
    const [n, t = "latest"] = ref.split(":");
    if (!s.loggedIn) { io.err(isEn ? DOCKER_SIM_EN.terminal.pushDenied : `denied: requested access to the resource is denied — use 'docker login' primeiro`); return null; }
    const img = s.images.find((i) => i.name === n && i.tag === t);
    if (!img) { io.err(`An image does not exist locally with the tag: ${ref}`); return null; }
    io.out(`The push refers to repository [docker.io/${s.loggedIn}/${n}]`);
    io.out(`${img.id.slice(0, 12)}: Pushing image layer...`);
    io.out(`${img.id.slice(0, 12)}: Pushed`);
    io.out(`${t}: digest: sha256:${img.id}${"a".repeat(40)} size: ${img.size}`);
    // adiciona ao registry simulado (substitui se já existe)
    next.registry = next.registry.filter((i) => !(i.name === n && i.tag === t));
    next.registry.push({ ...img, size: img.size });
    return next;
  }

  // ===== docker history <image> =====
  const historyMatch = args.match(/^history\s+(\S+)$/);
  if (historyMatch) {
    const ref = historyMatch[1];
    const [n, t = "latest"] = ref.split(":");
    const img = s.images.find((i) => i.name === n && i.tag === t);
    if (!img) { io.err(`Error: No such image: ${ref}`); return null; }
    io.out("IMAGE          CREATED        CREATED BY                                          SIZE");
    if (img.layers) {
      img.layers.forEach((l, i) => {
        const cmd = l.trim();
        const layerSize = cmd.startsWith("RUN") ? "120MB" : cmd.startsWith("COPY") || cmd.startsWith("ADD") ? "8MB" : "0B";
        io.out(`${i === 0 ? img.id.slice(0, 12) : "<missing>".padEnd(13)}  3 minutes ago  /bin/sh -c #(nop) ${cmd.length > 45 ? cmd.slice(0, 44) + "…" : cmd.padEnd(45)} ${layerSize}`);
      });
    } else {
      io.out(`${img.id.slice(0, 12)}  2 weeks ago    /bin/sh -c #(nop) CMD ["/${n}"]                ${img.size}`);
    }
    if (n === "app" && t === "slim") (next as any)._historiedAppSlim = true;
    return next;
  }

  // ===== docker stats (snapshot, simulado) =====
  if (args === "stats" || args === "stats --no-stream") {
    io.out("CONTAINER ID   NAME              CPU %     MEM USAGE / LIMIT     MEM %     NET I/O");
    const running = s.containers.filter((c) => c.status === "running");
    if (!running.length) io.out(isEn ? DOCKER_SIM_EN.terminal.noRunningContainers : "(nenhum container rodando)");
    running.forEach((c) => {
      const seed = parseInt(c.id.slice(0, 4), 16);
      const cpu = ((seed % 50) + 5).toFixed(1);
      const memUsed = (seed % 380) + 20;
      const memMax = c.imageRef.includes("postgres") ? 512 : 256;
      const memPct = ((memUsed / memMax) * 100).toFixed(1);
      const net = `${(seed % 50) / 10}MB / ${(seed % 30) / 10}MB`;
      io.out(`${c.id.slice(0, 12).padEnd(15)}${c.name.padEnd(18)}${cpu}%      ${memUsed}MiB / ${memMax}MiB        ${memPct}%      ${net}`);
    });
    return null;
  }

  // ===== docker system prune [-a] [-f] / df / info =====
  if (args.startsWith("system prune") || args === "system prune") {
    const all = /(?:^|\s)(-a|--all)(?:\s|$)/.test(args);
    // remove containers parados
    const stoppedIds = s.containers.filter((c) => c.status === "stopped").map((c) => c.id);
    next.containers = s.containers.filter((c) => c.status === "running");
    // remove networks não usadas
    const usedNets = new Set(next.containers.flatMap(networksOf).concat(["bridge", "host", "none"]));
    next.networks = s.networks.filter((nw) => usedNets.has(nw.name));
    // remove imagens dangling (com -a, remove todas que não estão em uso)
    let removedImgs: Image[] = [];
    if (all) {
      const usedImgs = new Set(next.containers.map((c) => c.imageRef));
      removedImgs = s.images.filter((i) => !usedImgs.has(`${i.name}:${i.tag}`));
      next.images = s.images.filter((i) => usedImgs.has(`${i.name}:${i.tag}`));
    }
    io.out("Deleted Containers:");
    stoppedIds.forEach((id) => io.out(id));
    if (removedImgs.length) {
      io.out("Deleted Images:");
      removedImgs.forEach((i) => io.out(`untagged: ${i.name}:${i.tag}`));
    }
    const reclaim = removedImgs.length * 200 + stoppedIds.length * 5;
    io.out(`Total reclaimed space: ${reclaim}MB`);
    return next;
  }

  if (args === "system df") {
    io.out("TYPE            TOTAL     ACTIVE     SIZE      RECLAIMABLE");
    io.out(`Images          ${String(s.images.length).padEnd(10)}${String(s.containers.length).padEnd(11)}${s.images.length * 200}MB     ${(s.images.length - s.containers.length) * 200}MB`);
    io.out(`Containers      ${String(s.containers.length).padEnd(10)}${String(s.containers.filter((c) => c.status === "running").length).padEnd(11)}${s.containers.length * 5}MB       ${s.containers.filter((c) => c.status === "stopped").length * 5}MB`);
    io.out(`Local Volumes   ${String(s.volumes.length).padEnd(10)}${String(s.volumes.length).padEnd(11)}${s.volumes.length * 50}MB      0MB`);
    (next as any)._dfSeen = true;
    return next;
  }

  io.err(isEn ? DOCKER_SIM_EN.terminal.unsupportedDockerCmd(args) : `docker: '${args}' não suportado neste simulador. Use 'help'.`);
  return null;
};

export interface HttpProbe {
  port: number;
  path: string;
  container?: string;
  status: 0 | 200 | 404 | 503;
  message: string;
}

export function probeHttp(s: State, port: number, path: string): HttpProbe {
  const c = portOwner(s, port);
  const target = c?.ports.find(p => p.host === port)?.container;
  const details = { port, path, container: c?.name };
  if (!c || !target || target !== listener(c)) {
    return { ...details, status: 0, message: `curl: (7) Failed to connect to localhost port ${port}: Connection refused` };
  }
  if (target === 80 && path === "/") {
    return { ...details, status: 200, message: `<h1>Welcome to nginx (container ${c.id})</h1>` };
  }
  if (target === 8000 && path === "/health") {
    const host = c.env.DB_HOST ?? "localhost";
    const db = s.containers.find(x => x.name === host && x.status === "running");
    const unavailable = (message: string): HttpProbe => ({ ...details, status: 503, message });
    if (host === "localhost") return unavailable("DB_HOST=localhost · 127.0.0.1:5432 connection refused");
    if (!db || !commonNetwork(c, db)) return unavailable(`getaddrinfo ENOTFOUND ${host}`);
    if (listener(db) !== 5432) return unavailable(`${host}:5432 connection refused`);
    if (readFile(s, db, pgRoot + "/database") !== "cargas") return unavailable('database "cargas" does not exist');
    return { ...details, status: 200, message: '{"api":"ok","database":"cargas"}' };
  }
  if (target !== 80 && target !== 8000) return { ...details, status: 0, message: "curl: (52) Empty reply from server" };
  return { ...details, status: 404, message: "Not Found" };
}

// One command produces one state transition and a transcript, without React callbacks.
export function runDocker(s: State, command: string, isEn: boolean) {
  const lines: Line[] = [];
  const io = {
    out: (text: string) => { lines.push({ type: "out", text }); },
    err: (text: string) => { lines.push({ type: "err", text }); },
    info: (text: string) => { lines.push({ type: "info", text }); },
  };
  const cmd = command.trim();
  const curl = cmd.match(/^curl\s+(?:-i\s+)?(?:http:\/\/)?(?:localhost|127\.0\.0\.1):(\d+)(\/\S*)?$/);
  let probe: HttpProbe | undefined;
  let state = s;
  if (curl) {
    probe = probeHttp(s, Number(curl[1]), curl[2] || "/");
    if (probe.status) io.out(`HTTP/1.1 ${probe.status} ${probe.status === 200 ? "OK" : probe.status === 404 ? "Not Found" : "Service Unavailable"}`);
    if (probe.status === 200) io.out(probe.message);
    else io.err(probe.message);
    state = { ...s, _curled: probe.status === 200 && probe.port === 8080 && probe.path === "/" };
  } else if (cmd.startsWith("docker ")) {
    state = execDocker(s, cmd.slice(7).trim(), isEn, io) ?? s;
  } else io.err(isEn ? DOCKER_SIM_EN.terminal.cmdNotFound(cmd) : `Comando não reconhecido: ${cmd}`);
  return { state, lines, probe, failed: lines.some(line => line.type === "err") };
}
