// Isolated model. Commands only read and update these fictional devices.
export const station = "192.168.1.42";
export const router = "192.168.1.1";
export const resolver = "192.168.1.53";
export const guestDns = "192.168.1.54";
export const dashboard = "192.168.2.20";
export const domain = "painel.docas.test";
export const httpTest = `curl http://${domain}`;

export interface Configuration {
  link: boolean;
  prefix: number;
  gateway: string;
  dns: string;
  http: boolean;
}

const baseline: Configuration = { link: true, prefix: 26, gateway: router, dns: resolver, http: true };
export const faults = [
  { link: false },
  { prefix: 16 },
  { gateway: "" },
  { dns: guestDns },
  { http: false },
  { gateway: "192.168.1.62", dns: guestDns, http: false },
] satisfies Partial<Configuration>[];

export type Evidence = "down" | "prefix" | "arpMiss" | "noRoute" | "local" | "byIp" | "nx" | "resolved" | "refused" | "gatewayMiss";
export const requirements: Evidence[][] = [
  ["down"],
  ["prefix", "arpMiss"],
  ["local", "noRoute"],
  ["byIp", "nx"],
  ["resolved", "refused"],
  ["nx", "gatewayMiss"],
];

export type Device = "pc" | "switch" | "dns" | "router" | "web";
export interface TraceStep {
  protocol: "LINK" | "IPv4" | "ARP" | "ICMP" | "DNS" | "TCP" | "HTTP";
  path: Device[];
  detail: string;
  failed: boolean;
}
export interface LabState {
  incident: number;
  config: Configuration;
  neighbors: Record<string, string>;
  evidence: Evidence[];
  trace: TraceStep[];
  output: string;
  failed: boolean;
  verified: boolean;
}

export function beginIncident(incident: number): LabState {
  return {
    incident, config: { ...baseline, ...faults[incident] }, neighbors: {},
    evidence: [], trace: [], output: "", failed: false, verified: false,
  };
}

export function canRepair(state: LabState) {
  return requirements[state.incident].every(item => state.evidence.includes(item));
}

export function canChangeHttp(state: LabState) {
  return state.config.http || state.evidence.includes("refused");
}

export function configure(state: LabState, config: Configuration): LabState {
  if (!canRepair(state) || state.verified) return state;
  if (!canChangeHttp(state) && config.http) return state;
  // Applying a profile cycles the interface, clearing both stale and failed entries.
  return { ...state, config: { ...config }, neighbors: {}, trace: [], output: "", failed: false };
}

function toNumber(ip: string) {
  return ip.split(".").reduce((addr, octet) => addr * 256 + Number(octet), 0);
}

function toAddress(value: number) {
  return [24, 16, 8, 0].map(shift => (value >>> shift) & 255).join(".");
}

export function subnetInfo(prefix: number) {
  const size = 2 ** (32 - prefix);
  const first = Math.floor(toNumber(station) / size) * size;
  return {
    network: toAddress(first), broadcast: toAddress(first + size - 1),
    mask: toAddress(2 ** 32 - size), hosts: size - 2,
    contains: (ip: string) => toNumber(ip) >= first && toNumber(ip) < first + size,
  };
}

const macs: Record<string, string> = {
  [router]: "02:dc:00:00:01:01", [resolver]: "02:dc:00:00:01:35", [guestDns]: "02:dc:00:00:01:36",
};

export const practiceCommands = [
  "ip link", "ip a", "ip route", `ip route get ${dashboard}`, "ip neigh",
  `ping ${router}`, `ping ${dashboard}`, `traceroute ${dashboard}`,
  `nslookup ${domain}`, `dig ${domain}`, `curl http://${dashboard}`, httpTest,
  "help", "clear", "reset",
];

export function diagnose(previous: LabState, command: string, en = false): LabState {
  const cmd = command.trim().toLowerCase().replace(/\s+/g, " ");
  const { config } = previous;
  const subnet = subnetInfo(config.prefix);
  const state: LabState = {
    ...previous, neighbors: { ...previous.neighbors }, evidence: [...previous.evidence],
    trace: [], output: "", failed: false,
  };
  const record = (item: Evidence) => {
    if (!state.evidence.includes(item)) state.evidence.push(item);
  };
  const lastStep = () => state.trace[state.trace.length - 1];
  const step = (protocol: TraceStep["protocol"], path: Device[], detail: string, failed = false) => {
    state.trace.push({ protocol, path, detail, failed });
    if (failed) state.failed = true;
  };
  const result = (output: string, failed = false) => {
    state.output = output;
    state.failed ||= failed;
    return state;
  };
  const pathTo = (ip: string): Device[] => {
    if (ip === station) return ["pc"];
    if (ip === dashboard) return ["pc", "switch", "router", "web"];
    return ["pc", "switch", ip === router ? "router" : "dns"];
  };
  const route = (ip: string) => {
    if (!config.link) {
      step("LINK", ["pc"], "eth0 DOWN", true);
      return "";
    }
    const local = subnet.contains(ip);
    if (!local && !config.gateway) {
      step("IPv4", ["pc"], `${ip} · Network is unreachable`, true);
      if (ip === dashboard) record("noRoute");
      return "";
    }
    const hop = local ? ip : config.gateway;
    step("IPv4", ["pc"], `${ip} ${local ? "dev eth0" : "via " + hop} src ${station}`);
    return hop;
  };
  // Only the next hop needs a local MAC. A remote IP never answers LAN broadcasts.
  const reach = (ip: string) => {
    if (ip === station) return true;
    const hop = route(ip);
    if (!hop) return false;
    if (state.neighbors[hop] && state.neighbors[hop] !== "FAILED") return true;
    const mac = macs[hop];
    step("ARP", ["pc", "switch"], `Who has ${hop}? Tell ${station}`);
    if (!mac || !subnet.contains(hop)) {
      state.neighbors[hop] = "FAILED";
      step("ARP", ["switch"], `${hop} · no reply`, true);
      if (hop === dashboard) record("arpMiss");
      if (hop === config.gateway && ip === dashboard) record("gatewayMiss");
      return false;
    }
    state.neighbors[hop] = mac;
    step("ARP", pathTo(hop).reverse(), `${hop} is at ${mac}`);
    return true;
  };
  const lookup = (name: string) => {
    if (!reach(config.dns)) return "";
    const found = config.dns === resolver && name === domain;
    step("DNS", pathTo(config.dns), `UDP → ${config.dns}:53 · A? ${name}`);
    step("DNS", pathTo(config.dns).reverse(), found ? `A ${dashboard} · TTL 300` : "NXDOMAIN", !found);
    if (name === domain) record(found ? "resolved" : "nx");
    return found ? dashboard : "";
  };

  if (cmd === "help") return result(practiceCommands.join("\n"));
  if (/^(ip (link|link show|a|addr|addr show)|ifconfig)$/.test(cmd)) {
    if (!config.link) record("down");
    step("LINK", ["pc"], config.link ? "eth0 UP" : "eth0 DOWN", !config.link);
    if (cmd !== "ip link" && cmd !== "ip link show") record("prefix");
    const link = `2: eth0: mtu 1500 state ${config.link ? "UP" : "DOWN"}\n   link/ether 02:dc:00:00:01:2a`;
    return result(cmd.startsWith("ip link") ? link : link + `\n   inet ${station}/${config.prefix} brd ${subnet.broadcast}\n   netmask ${subnet.mask}`);
  }
  if (/^ip (r|route)( show)?$/.test(cmd)) {
    if (!config.gateway) {
      record("noRoute");
      step("IPv4", ["pc"], "default · " + (en ? "missing" : "ausente"), true);
    }
    record("prefix");
    return result([
      config.gateway && `default via ${config.gateway} dev eth0`,
      `${subnet.network}/${config.prefix} dev eth0 scope link src ${station}`,
    ].filter(Boolean).map(line => line + (config.link ? "" : " linkdown")).join("\n"));
  }
  if (/^(ip (n|neigh|neigh show)|arp -a)$/.test(cmd)) {
    state.trace = previous.trace;
    return result(Object.entries(state.neighbors).map(([ip, mac]) =>
      `${ip} dev eth0 ${mac === "FAILED" ? mac : "lladdr " + mac + " REACHABLE"}`
    ).join("\n") || (en ? "(empty neighbor table)" : "(tabela de vizinhos vazia)"));
  }

  const match = /^(ping|traceroute|tracert|ip route get|nslookup|dig|curl) (\S+)$/.exec(cmd);
  if (!match) return result(en ? "Check the syntax with help." : "Confira a sintaxe com help.", true);
  const action = match[1];
  if (action === "nslookup" || action === "dig") {
    const answer = lookup(match[2]);
    const status = answer ? `${match[2]} 300 IN A ${answer}` : lastStep()?.protocol === "DNS" ? "NXDOMAIN" : "no servers could be reached";
    return result(`Server: ${config.dns}#53\n${status}`);
  }

  const target = action === "curl" ? match[2].replace(/^http:\/\//, "").replace(/(:80)?\/?$/, "") : match[2];
  const byName = target === domain;
  if (![station, router, dashboard, resolver, guestDns, domain].includes(target)) {
    return result(en ? "Use a device or name on the Docks map." : "Use um dispositivo ou nome do mapa das Docas.", true);
  }
  const ip = byName ? lookup(target) : target;
  if (!ip) return result(`${action}: Could not resolve host: ${target}`, true);
  if (action === "ip route get") {
    if (ip === station) return result(`local ${station} dev lo`);
    return result(route(ip) ? lastStep().detail : "RTNETLINK answers: Network is unreachable");
  }
  if (!reach(ip)) {
    return result(lastStep()?.protocol === "ARP"
      ? `From ${station} Destination Host Unreachable` : "Network is unreachable");
  }

  const path = pathTo(ip);
  const reply = [...path].reverse();
  if (action === "ping") {
    if (ip === router) record("local");
    const ttl = ip === dashboard ? 63 : 64;
    step("ICMP", path, `${station} → ${ip} · Echo request`);
    step("ICMP", reply, `${ip} → ${station} · Echo reply · TTL ${ttl}`);
    return result(`64 bytes from ${ip}: icmp_seq=1 ttl=${ttl} time=${ttl === 63 ? "3.21" : "0.58"} ms\n1 transmitted, 1 received, 0% packet loss`);
  }
  if (action === "traceroute" || action === "tracert") {
    if (ip === dashboard) step("ICMP", pathTo(router).reverse(), `${router} · TTL exceeded`);
    step("ICMP", reply, `${ip} · Echo reply`);
    return result(ip === dashboard ? `1  ${router}  0.58 ms\n2  ${ip}  3.21 ms` : `1  ${ip}  0.58 ms`);
  }

  step("TCP", path, `${station}:49152 → ${ip}:80 · SYN`);
  if (ip !== dashboard || !config.http) {
    if (ip === dashboard) record("refused");
    step("TCP", reply, `${ip}:80 → ${station}:49152 · RST, ACK`, true);
    return result(`curl: (7) Failed to connect to ${target} port 80: Connection refused`);
  }
  step("TCP", reply, "SYN, ACK");
  step("TCP", path, "ACK");
  step("HTTP", path, `GET / HTTP/1.1 · Host: ${target}`);
  step("HTTP", reply, "HTTP/1.1 200 OK");
  if (!byName) record("byIp");
  // A successful request alone does not certify the assigned /26 address plan.
  state.verified = previous.verified || (byName && canRepair(state) && config.prefix === baseline.prefix);
  return result("HTTP/1.1 200 OK\n" + (en ? "Docks dashboard online" : "Painel das Docas online"));
}
