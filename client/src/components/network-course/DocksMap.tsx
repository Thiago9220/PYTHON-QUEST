import { useState } from "react";
import { ChevronLeft, ChevronRight, Laptop, Network, Router, Server, Waypoints } from "lucide-react";
import { dashboard, router, station, type Device, type LabState, type TraceStep } from "@/lib/docksNetwork";

const nodes = {
  pc: { x: 78, y: 103, icon: Laptop, ip: station },
  switch: { x: 224, y: 103, icon: Network, ip: "LAN · 01" },
  dns: { x: 380, y: 42, icon: Waypoints, ip: ".53 / .54" },
  router: { x: 380, y: 164, icon: Router, ip: router },
  web: { x: 542, y: 164, icon: Server, ip: dashboard },
};

function explain(step: TraceStep, en: boolean) {
  switch (step.protocol) {
    case "LINK": return step.failed
      ? en ? "The interface is disabled. No frame left the workstation." : "A interface está desativada. Nenhum quadro saiu da estação."
      : en ? "The interface is enabled. Test IP reachability next." : "A interface está habilitada. Teste agora a comunicação IP.";
    case "IPv4": return step.failed
      ? en ? "No route matches this destination. Check the default route." : "Nenhuma rota atende ao destino. Verifique a rota padrão."
      : en ? "The prefix decides whether to deliver directly or use the next hop shown after via." : "O prefixo define se a entrega é direta ou pelo próximo salto indicado após via.";
    case "ARP": return step.failed
      ? en ? "No local reply. Check the prefix and the next hop in the neighbor table." : "Sem resposta na LAN. Confira o prefixo e o próximo salto em ip neigh."
      : en ? "ARP maps a local IPv4 address to a MAC. The switch floods the request only within this LAN." : "ARP associa um IPv4 local a um MAC. O switch difunde a pergunta apenas dentro desta LAN.";
    case "ICMP": return en ? "ICMP reports IP reachability or a routing event. The web service is a separate test." : "ICMP informa alcance IP ou um evento de rota. O serviço web precisa de um teste próprio.";
    case "DNS": return step.failed
      ? en ? "DNS replied, but this resolver has no such name. Compare the server address with the map." : "O DNS respondeu, mas desconhece esse nome. Compare o endereço do servidor com o mapa."
      : en ? "An A query asks for IPv4. The answer TTL says how long a resolver may cache it in seconds." : "Uma consulta A pede o IPv4. O TTL da resposta indica por quantos segundos ela pode ficar em cache.";
    case "TCP": return step.failed
      ? en ? "A TCP reset refused this connection before an HTTP request could be sent." : "O RST recusou a conexão TCP antes que fosse possível enviar uma requisição HTTP."
      : en ? "SYN, SYN-ACK and ACK establish the connection before HTTP uses it." : "SYN, SYN-ACK e ACK estabelecem a conexão antes de o HTTP usá-la.";
    case "HTTP": return en ? "GET requests the page. Status 200 means the server handled this request successfully." : "GET solicita a página. O código 200 indica que o servidor atendeu ao pedido com sucesso.";
  }
}

export function DocksMap({ state, failure, en }: { state: LabState; failure?: LabState; en: boolean }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [device, setDevice] = useState<Device | null>(null);
  const [review, setReview] = useState(false);
  const { trace, config } = review && failure ? failure : state;
  const index = selected ?? trace.length - 1;
  const step = trace[index];
  const color = step?.failed ? "#eb916f" : "#93c7a4";
  const labels = {
    pc: en ? "Station" : "Estação", switch: "Switch", router: "Gateway", dns: "DNS", web: en ? "Dashboard" : "Painel",
  };
  const details = {
    pc: `eth0 · ${station}/${config.prefix} · 02:dc:00:00:01:2a`,
    switch: en ? "Layer 2 · Ethernet frames stay in the LAN until a router forwards the IP packet." : "Camada 2 · Quadros Ethernet ficam na LAN até um roteador encaminhar o pacote IP.",
    dns: en ? "192.168.1.53 · Internal DNS   /   192.168.1.54 · Guest DNS" : "192.168.1.53 · DNS interno   /   192.168.1.54 · Visitantes",
    router: en ? "192.168.1.1 · Connects the LAN to the dashboard network." : "192.168.1.1 · Liga a LAN à rede do painel.",
    web: "painel.docas.test · 192.168.2.20 · HTTP / TCP 80",
  };
  const choose = (i: number) => { setSelected(i); setDevice(null); };
  return (
    <section className="min-w-0 border border-slate-700 bg-slate-900/80">
      <h3 className="flex items-center gap-2 border-b border-slate-800 px-4 py-3 text-sm font-semibold">
        <Network size={16} className="text-cyan-400" />{en ? "Packet path" : "Caminho do pacote"}
        <span className="ml-auto font-mono text-xs text-slate-400">LAN 01 ↔ LAN 02</span>
      </h3>
      {failure && failure.trace !== state.trace && state.trace.length > 0 && (
        <div className="flex items-center gap-2 px-3 pt-3 text-xs">
          {[en ? "Last failure" : "Última falha", en ? "Current test" : "Teste atual"].map((label, i) => (
            <button key={i} aria-pressed={review === (i === 0)}
              onClick={() => { setReview(i === 0); setSelected(null); setDevice(null); }}
              className="border border-slate-700 px-3 py-2 text-slate-300 aria-pressed:border-cyan-400 aria-pressed:text-cyan-300">
              {label}
            </button>
          ))}
          <span className="ml-auto font-mono text-slate-400">eth0 /{config.prefix}</span>
        </div>
      )}
      <svg viewBox="0 0 620 247" className="block w-full" aria-label={en ? "Docks topology" : "Topologia das Docas"}>
        <defs>
          <pattern id="docks-grid" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.9" fill="#3a4940" />
          </pattern>
        </defs>
        <rect width="620" height="247" fill="url(#docks-grid)" />
        <path d="M458 8V235" stroke="#47514c" strokeDasharray="3 6" />
        <path d="M78 103H224L380 42M224 103L380 164H542" stroke="#54615b" strokeWidth="2" fill="none" />
        {step && step.path.length > 1 && (
          <polyline key={String(review) + index} points={step.path.map(id => `${nodes[id].x},${nodes[id].y}`).join(" ")}
            fill="none" stroke={color} strokeWidth="3" strokeDasharray="9 5">
            <animate attributeName="stroke-dashoffset" from="28" to="0" dur="1.5s" repeatCount="3" />
          </polyline>
        )}
        {(Object.keys(nodes) as Device[]).map(id => {
          const { x, y, icon: Icon, ip } = nodes[id];
          const active = step?.path.includes(id);
          const selectedDevice = device === id;
          return (
            <g key={id} transform={`translate(${x},${y})`} tabIndex={0} role="button" aria-label={labels[id]}
              onClick={() => setDevice(id)} onKeyDown={e => {
                if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setDevice(id); }
              }} className="cursor-pointer">
              <circle r="30" stroke={selectedDevice ? "#efd2a1" : active ? color : "#938368"} strokeWidth={active || selectedDevice ? 3 : 1.5}
                fill={active ? "#27382e" : "#1d2421"} />
              <Icon x={-14} y={-14} size={28} color={active ? color : "#e9d3a6"} />
              <text y={49} textAnchor="middle" fontSize="16" fill="#e5e6da">{labels[id]}</text>
              <text y={68} textAnchor="middle" fontFamily="monospace" fontSize="15" fill="#b3bdb6">{ip}</text>
            </g>
          );
        })}
      </svg>
      <p className="min-h-12 border-y border-slate-800 px-4 py-2 text-xs leading-5 text-slate-300" aria-live="polite">
        {device ? details[device] : en ? "Select a device to inspect it. The dashed line separates the two networks." : "Selecione um dispositivo para inspecioná-lo. A linha tracejada separa as duas redes."}
      </p>
      <div className="p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
          {review ? (en ? "Last failure" : "Última falha") : (en ? "Last test" : "Último teste")}
          {!!step && <>
            <span className="ml-auto font-mono text-xs text-slate-300">{index + 1} / {trace.length}</span>
            <button disabled={index <= 0} onClick={() => choose(index - 1)} aria-label={en ? "Previous step" : "Etapa anterior"} className="border border-slate-700 p-1 disabled:opacity-30"><ChevronLeft size={16} /></button>
            <button disabled={index === trace.length - 1} onClick={() => choose(index + 1)} aria-label={en ? "Next step" : "Próxima etapa"} className="border border-slate-700 p-1 disabled:opacity-30"><ChevronRight size={16} /></button>
          </>}
        </div>
        {step ? <>
          <div className="flex flex-wrap gap-1.5">
            {trace.map((item, i) => (
              <button key={i} onClick={() => choose(i)} aria-pressed={index === i} title={item.detail}
                className={`border px-2 py-1 font-mono text-xs ${item.failed ? "text-red-300" : "text-emerald-300"} ${index === i ? "border-current bg-slate-800" : "border-slate-700 hover:bg-slate-800"}`}>
                {i + 1} {item.protocol}
              </button>
            ))}
          </div>
          <p className="mt-3 break-words font-mono text-xs leading-5" style={{ color }}>{step.detail}</p>
          {step.path.length > 1 && <p className="mt-1 text-xs text-slate-300">{step.path.map(id => labels[id]).join(" → ")}</p>}
          <p className="mt-1 text-sm leading-relaxed text-slate-300">{explain(step, en)}</p>
        </> : <p className="text-sm leading-relaxed text-slate-400">{en
          ? "Local checks stay on the workstation. Send a ping or open the dashboard to inspect each step here."
          : "Consultas locais ficam na estação. Envie um ping ou abra o painel para acompanhar cada etapa aqui."}</p>}
      </div>
    </section>
  );
}
