import { useLanguage } from "@/contexts/LanguageContext";
import { SimulatorTour } from "./SimulatorTour";

const COPY = {
  pt: {
    label: "Tour de Redes",
    title: "Simulador de Redes",
    intro: "Aprenda a ler um mapa de rede, entender como uma conexão chega ao destino e descobrir onde ela falhou. O terminal e a rede fazem parte do simulador.",
    docks: "O painel das Docas parou de abrir pelo nome",
    docksIntro: "Lia ainda consegue abrir o painel pelo endereço IP. Quando usa o nome, a estação informa que não encontrou o endereço.",
    byIp: "Pelo IP",
    byName: "Pelo nome",
    reachable: "O painel responde.",
    unresolved: "Endereço não encontrado.",
    question: "O que verificar primeiro?",
    answer: "O DNS. Como o painel responde pelo IP, comece verificando se o nome do painel tem um registro e se ele aponta para o endereço esperado.",
    concepts: "Conceitos fundamentais",
    glossary: [
      ["IP", "Endereço lógico atribuído a uma interface de rede. Uma máquina pode ter mais de um IP."],
      ["Sub-rede", "Conjunto de endereços que compartilham um prefixo. Por exemplo, 192.168.1.0/24 abrange 192.168.1.0 a 192.168.1.255."],
      ["Gateway padrão", "Roteador para o qual a máquina encaminha o tráfego quando não tem uma rota mais específica."],
      ["DNS", "Sistema que consulta registros associados a nomes. Um registro A associa um nome a um endereço IPv4."],
      ["Porta", "Número usado pelo TCP ou UDP para entregar dados ao serviço certo. Por convenção, HTTPS costuma usar 443."],
      ["Pacote IP", "Unidade enviada pela rede com endereços de origem e destino. Pode transportar, por exemplo, um segmento TCP ou um datagrama UDP."],
      ["Banner", "Mensagem de apresentação que alguns serviços enviam ao receber uma conexão."],
      ["CIDR", "Notação em que a barra indica quantos bits pertencem ao prefixo. Em IPv4, /24 abrange 256 endereços, incluindo os reservados para rede e broadcast de uma sub-rede comum."],
    ],
    nat: "NAT de saída: da requisição à resposta",
    natColumns: ["Trecho", "IP de origem", "IP de destino"],
    natDirections: ["Ida · requisição", "Volta · resposta"],
    natHops: [["Cliente → Roteador", "Roteador → Servidor"], ["Servidor → Roteador", "Roteador → Cliente"]],
    natNote: "Na ida, o roteador troca o IP de origem pelo seu endereço externo. Na volta, usa o mapeamento guardado para trocar o IP de destino e entregar a resposta ao cliente.",
    lab: "A rede do laboratório",
    labIntro: "No Plantão das Docas, resolva seis chamados com Lia. Selecione um teste, execute no terminal e siga o pacote no mapa. Ajuste a configuração, teste o painel pelo nome e explique o resultado. A aba Níveis clássicos abre a rede da CorpHQ. As duas redes são simuladas.",
    levelsTitle: "Níveis clássicos da CorpHQ",
    levels: {
      1: ["Rede local", "Identifique o endereço e o gateway da estação."],
      2: ["Nomes e endereços", "Veja como o DNS associa um nome a um endereço."],
      3: ["Portas e serviços", "Associe portas aos serviços em execução no laboratório."],
      4: ["Respostas de serviços", "Compare respostas de serviços e reconheça o protocolo de cada um."],
      5: ["Tráfego de rede", "Observe conexões e compare os protocolos que aparecem no tráfego."],
      6: ["Autenticação e compartilhamentos", "Reconheça riscos de senhas fracas e permissões de compartilhamento amplas demais."],
      7: ["Permissões no servidor", "Identifique configurações que concedem mais privilégios do que o necessário."],
      8: ["Análise de pacotes", "Reconstrua uma sequência de eventos a partir de uma captura."],
      9: ["Firewall", "Veja como regras de filtragem limitam quais conexões podem passar."],
    },
    controls: "Como usar o terminal",
    help: "O comando help lista as opções do simulador.",
    history: "As setas ↑ e ↓ percorrem o histórico. Tab completa o que você começou a digitar.",
    map: "Selecione um dispositivo no mapa para ver os detalhes que já foram descobertos.",
    reset: "clear limpa o terminal. reset reinicia o nível.",
    finish: "Iniciar laboratório",
  },
  en: {
    label: "Networking tour",
    title: "Network Simulator",
    intro: "Learn to read a network map, follow a connection to its destination, and find where it failed. The terminal and network are part of the simulator.",
    docks: "The Docks dashboard stopped opening by name",
    docksIntro: "Lia can still open the dashboard by IP address. When she uses its name, the workstation says it can’t find the address.",
    byIp: "By IP",
    byName: "By name",
    reachable: "The dashboard responds.",
    unresolved: "Address not found.",
    question: "What should you check first?",
    answer: "DNS. Since the dashboard responds by IP, start by checking whether its name has a record and whether that record points to the expected address.",
    concepts: "Core concepts",
    glossary: [
      ["IP", "A logical address assigned to a network interface. A machine can have more than one IP address."],
      ["Subnet", "A set of addresses that share a prefix. For example, 192.168.1.0/24 spans 192.168.1.0 to 192.168.1.255."],
      ["Default gateway", "The router a machine forwards traffic to when it has no more specific route."],
      ["DNS", "A system for looking up records associated with names. An A record maps a name to an IPv4 address."],
      ["Port", "A number TCP or UDP uses to deliver data to the right service. HTTPS commonly uses port 443."],
      ["IP packet", "A unit sent over the network with source and destination addresses. It can carry a TCP segment or a UDP datagram, for example."],
      ["Banner", "A greeting that some services send when you connect."],
      ["CIDR", "Notation where the slash indicates the number of prefix bits. In IPv4, /24 spans 256 addresses, including the network and broadcast addresses in a typical subnet."],
    ],
    nat: "Outbound NAT: from request to reply",
    natColumns: ["Hop", "Source IP", "Destination IP"],
    natDirections: ["Outbound · request", "Inbound · reply"],
    natHops: [["Client → Router", "Router → Server"], ["Server → Router", "Router → Client"]],
    natNote: "On the way out, the router replaces the source IP with its external address. On the way back, it uses the stored mapping to replace the destination IP and deliver the reply to the client.",
    lab: "The lab network",
    labIntro: "On the Docks shift, solve six incidents with Lia. Select a test, run it in the terminal and follow the packet on the map. Adjust the configuration, test the dashboard by name and explain the result. Classic levels opens the CorpHQ network. Both networks are simulated.",
    levelsTitle: "Classic CorpHQ levels",
    levels: {
      1: ["Local network", "Identify the workstation’s address and gateway."],
      2: ["Names and addresses", "See how DNS maps a name to an address."],
      3: ["Ports and services", "Match ports to the services running in the lab."],
      4: ["Service responses", "Compare service responses and recognize the protocol each uses."],
      5: ["Network traffic", "Observe connections and compare the protocols in the traffic."],
      6: ["Authentication and file shares", "Recognize the risks of weak passwords and overly broad sharing permissions."],
      7: ["Server permissions", "Identify configurations that grant more privileges than necessary."],
      8: ["Packet analysis", "Reconstruct a sequence of events from a capture."],
      9: ["Firewall", "See how filtering rules limit which connections can pass."],
    },
    controls: "Using the terminal",
    help: "The help command lists the simulator’s options.",
    history: "Use ↑ and ↓ to move through the command history. Tab completes what you started typing.",
    map: "Select a device on the map to see the details discovered so far.",
    reset: "clear clears the terminal. reset restarts the level.",
    finish: "Start lab",
  },
};

const CLIENT_IP = "192.168.1.5";
const ROUTER_IP = "203.0.113.10";
const SERVER_IP = "198.51.100.20";
const NAT_ADDRESSES = [
  [[CLIENT_IP, SERVER_IP], [ROUTER_IP, SERVER_IP]],
  [[SERVER_IP, ROUTER_IP], [SERVER_IP, CLIENT_IP]],
];

type NetworkTourProps = {
  levels: { id: number; title: string; missions: readonly unknown[] }[];
  stepIndex: number;
  onStepChange: (index: number) => void;
  onExit: () => void;
  onFinish: () => void;
};

const heading = "mb-4 text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl";
const paragraph = "max-w-prose text-sm leading-relaxed text-slate-300 sm:text-base";

export function NetworkTour({ levels, ...navigation }: NetworkTourProps) {
  const { lang } = useLanguage();
  const copy = COPY[lang];
  const levelCopy: Partial<Record<number, string[]>> = copy.levels;
  const steps = [
    {
      title: copy.title,
      content: (
        <section>
          <h1 className={heading}>{copy.title}</h1>
          <p className={paragraph}>{copy.intro}</p>
        </section>
      ),
    },
    {
      title: copy.docks,
      content: (
        <section>
          <h2 className={heading}>{copy.docks}</h2>
          <p className={paragraph}>{copy.docksIntro}</p>
          <dl className="my-5 max-w-2xl divide-y divide-slate-800 border-y border-slate-800 text-sm">
            {[
              [copy.byIp, "192.168.2.20", copy.reachable],
              [copy.byName, "painel.docas.test", copy.unresolved],
            ].map(([label, address, result]) => (
              <div key={label} className="grid gap-1 py-3 sm:grid-cols-[7rem_1fr]">
                <dt className="font-medium">{label}</dt>
                <dd className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-slate-300">
                  <code className="text-cyan-200">{address}</code>
                  {result}
                </dd>
              </div>
            ))}
          </dl>
          <details className="max-w-2xl text-sm leading-relaxed">
            <summary className="cursor-pointer font-semibold text-cyan-200">{copy.question}</summary>
            <p className="mt-2 text-slate-300">{copy.answer}</p>
          </details>
        </section>
      ),
    },
    {
      title: copy.concepts,
      content: (
        <section>
          <h2 className={heading}>{copy.concepts}</h2>
          <dl className="divide-y divide-slate-800 border-y border-slate-800">
            {copy.glossary.map(([term, definition]) => (
              <div key={term} className="grid gap-1 py-2.5 text-sm sm:grid-cols-[9rem_1fr] sm:gap-4">
                <dt className="font-semibold">{term}</dt>
                <dd className="leading-relaxed text-slate-300">{definition}</dd>
              </div>
            ))}
          </dl>
          <figure className="mt-7">
            <table className="w-full table-fixed border-collapse text-left text-xs sm:text-sm">
              <caption className="mb-2 text-left text-base font-semibold text-slate-100">{copy.nat}</caption>
              <thead className="text-slate-400">
                <tr>
                  {copy.natColumns.map((column) => (
                    <th key={column} scope="col" className="px-1 py-2 font-medium sm:px-3">{column}</th>
                  ))}
                </tr>
              </thead>
              {copy.natDirections.map((direction, index) => (
                <tbody key={direction}>
                  <tr className="border-t border-slate-700 bg-slate-900">
                    <th scope="rowgroup" colSpan={3} className="px-1 py-2 font-semibold text-cyan-200 sm:px-3">{direction}</th>
                  </tr>
                  {NAT_ADDRESSES[index].map(([source, destination], hop) => (
                    <tr key={hop} className="border-t border-slate-800">
                      <th scope="row" className="px-1 py-2 font-normal sm:px-3">{copy.natHops[index][hop]}</th>
                      <td className="break-all px-1 py-2 font-mono text-slate-300 sm:px-3">{source}</td>
                      <td className="break-all px-1 py-2 font-mono text-slate-300 sm:px-3">{destination}</td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
            <figcaption className="mt-3 max-w-prose text-sm leading-relaxed text-slate-300">{copy.natNote}</figcaption>
          </figure>
        </section>
      ),
    },
    {
      title: copy.lab,
      content: (
        <section>
          <h2 className={heading}>{copy.lab}</h2>
          <p className={paragraph}>{copy.labIntro}</p>
        </section>
      ),
    },
    {
      title: copy.levelsTitle,
      content: (
        <section>
          <h2 className={heading}>{copy.levelsTitle}</h2>
          <ol className="divide-y divide-slate-800 border-y border-slate-800" role="list">
            {levels.map((level) => {
              const [title, summary] = levelCopy[level.id] ?? [level.title];
              const count = level.missions.length;
              const missions = lang === "pt"
                ? (count === 1 ? "missão" : "missões")
                : (count === 1 ? "mission" : "missions");
              return (
                <li key={level.id} className="grid grid-cols-[1.5rem_1fr] gap-2 py-3 text-sm sm:gap-3">
                  <span className="tabular-nums text-slate-400">{level.id}.</span>
                  <div>
                    <div className="flex flex-wrap items-baseline gap-x-3">
                      <h3 className="font-semibold">{title}</h3>
                      <span className="text-xs text-slate-400">{count} {missions}</span>
                    </div>
                    {summary && <p className="mt-1 leading-relaxed text-slate-300">{summary}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ),
    },
    {
      title: copy.controls,
      content: (
        <section>
          <h2 className={heading}>{copy.controls}</h2>
          <ul className="max-w-prose list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-300">
            {[copy.help, copy.history, copy.map, copy.reset].map((tip) => <li key={tip}>{tip}</li>)}
          </ul>
        </section>
      ),
    },
  ];

  return (
    <SimulatorTour
      {...navigation}
      label={copy.label}
      background="/assets/images/network_bg.webp"
      accent="#d1b076"
      steps={steps}
      finishLabel={copy.finish}
    />
  );
}
