import { describe, expect, it } from "vitest";
import {
  beginIncident, canRepair, configure, dashboard, diagnose, domain, faults, guestDns,
  httpTest, requirements, resolver, router, station, subnetInfo, type LabState,
} from "@/lib/docksNetwork";
import { docksLessons, evidenceTasks } from "@/components/network-course/docksLessons";
import { DOCKS_PROGRESS_KEY } from "@/lib/localProgress";
import { isMirroredKey } from "@/lib/desktopSettings";

const ping = `ping ${dashboard}`;
const byIp = `curl http://${dashboard}`;
const healthy = { link: true, prefix: 26, gateway: router, dns: resolver, http: true };

function collect(incident: number, en = false) {
  const tasks = evidenceTasks(en);
  return requirements[incident].reduce<LabState>(
    (state, id) => diagnose(state, tasks[id][1], en), beginIncident(incident),
  );
}

describe("Plantão das Docas", () => {
  it.each([false, true])("exige evidências e teste por nome nos seis chamados (en=%s)", en => {
    const lessons = docksLessons(en);
    expect(lessons).toHaveLength(faults.length);
    lessons.forEach((lesson, i) => {
      expect(lesson.choices[lesson.answer]).toBeTruthy();
      const original = beginIncident(i);
      expect(diagnose(original, httpTest, en).verified).toBe(false);
      expect(configure(original, healthy)).toBe(original);
      const state = collect(i, en);
      expect(canRepair(state)).toBe(true);
      const inspected = i === 5 ? diagnose(configure(state, { ...healthy, http: false }), httpTest) : state;
      const repaired = configure(inspected, healthy);
      expect(repaired.verified).toBe(false);
      expect(diagnose(repaired, byIp).verified).toBe(false);
      const test = diagnose(repaired, httpTest, en);
      expect(test.verified).toBe(true);
      expect(test.trace.slice(-4).map(step => step.detail)).toEqual([
        "SYN, ACK", "ACK", `GET / HTTP/1.1 · Host: ${domain}`, "HTTP/1.1 200 OK",
      ]);
    });
  });

  it("não envia quadros com eth0 desativada nem executa entradas arbitrárias", () => {
    const state = beginIncident(0);
    const down = diagnose(state, ping);
    expect(down.trace.map(s => s.protocol)).toEqual(["LINK"]);
    expect(down.neighbors).toEqual({});
    expect(diagnose(state, "ip link garbage").evidence).toEqual([]);
    expect(diagnose(state, "curl http://example.test").failed).toBe(true);
    expect(diagnose(state, "ping 127.0.0.9").trace).toEqual([]);
    expect(state.trace).toEqual([]);
  });

  it("calcula o bloco CIDR e diferencia alcance da conformidade com o plano", () => {
    expect(subnetInfo(26)).toMatchObject({
      mask: "255.255.255.192", network: "192.168.1.0", broadcast: "192.168.1.63", hosts: 62,
    });
    expect(subnetInfo(26).contains("192.168.1.64")).toBe(false);
    expect(subnetInfo(16).contains(dashboard)).toBe(true);
    const state = collect(1);
    expect(state.neighbors[dashboard]).toBe("FAILED");
    const online = diagnose(configure(state, { ...healthy, prefix: 24 }), httpTest);
    expect(online.output).toContain("200 OK");
    expect(online.verified).toBe(false);
  });

  it("mantém o MAC do próximo salto no cache e não envia ARP para a rede remota", () => {
    const state = configure(collect(1), healthy);
    const first = diagnose(state, ping);
    expect(Object.keys(first.neighbors)).toEqual([router]);
    expect(first.trace.map(s => s.protocol)).toEqual(["IPv4", "ARP", "ARP", "ICMP", "ICMP"]);
    const second = diagnose(first, ping);
    expect(second.trace.map(s => s.protocol)).toEqual(["IPv4", "ICMP", "ICMP"]);
    expect(diagnose(second, "ip neigh").output).toContain(first.neighbors[router]);
    expect(diagnose(second, `ip route get ${dashboard}`).output).toContain(`via ${router} src ${station}`);
    expect(diagnose(second, `traceroute ${dashboard}`).output).toContain(`2  ${dashboard}`);
    expect(configure(second, healthy).neighbors).toEqual({});
  });

  it("distingue falhas de rota, nome e serviço", () => {
    const isolated = beginIncident(2);
    expect(diagnose(isolated, ping).output).toContain("Network is unreachable");
    expect(diagnose(isolated, `ping ${router}`).failed).toBe(false);
    const guest = beginIncident(3);
    expect(diagnose(guest, byIp).failed).toBe(false);
    expect(diagnose(guest, `dig ${domain}`).output).toContain(guestDns);
    expect(diagnose(guest, httpTest).trace.at(-1)?.detail).toBe("NXDOMAIN");
    const stopped = beginIncident(4);
    expect(diagnose(stopped, ping).failed).toBe(false);
    const refused = diagnose(stopped, httpTest);
    expect(refused.trace.at(-1)?.detail).toContain("RST, ACK");
    expect(refused.trace.some(s => s.protocol === "HTTP")).toBe(false);
  });

  it("expõe as três falhas do plantão final à medida que a configuração muda", () => {
    const state = collect(5);
    const dns = configure(state, { ...state.config, dns: resolver });
    expect(diagnose(dns, httpTest).trace.at(-1)?.protocol).toBe("ARP");
    const route = configure(dns, { ...dns.config, gateway: router });
    expect(configure(route, healthy)).toBe(route);
    const refused = diagnose(route, httpTest);
    expect(refused.trace.at(-1)?.protocol).toBe("TCP");
    expect(diagnose(configure(refused, healthy), httpTest).verified).toBe(true);
    expect(isMirroredKey(DOCKS_PROGRESS_KEY)).toBe(true);
  });
});
