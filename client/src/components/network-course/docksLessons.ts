import { dashboard, domain, httpTest, router, type Evidence } from "@/lib/docksNetwork";

interface Lesson {
  label: string;
  title: string;
  report: string;
  hint: string;
  question: string;
  choices: string[];
  answer: number;
  explanation: string;
}

export function docksLessons(en: boolean): Lesson[] {
  return en ? [
    {
      label: "Ethernet", title: "The silent workstation",
      report: "Lia here. The cable is in, but even the router is out of reach. Check eth0, bring the link back and open the dashboard by name.",
      hint: "Run ip link. DOWN means the interface is disabled. Set eth0 to UP in settings, apply, then test the dashboard with curl.",
      question: "What does UP tell us about eth0 here?",
      choices: ["DNS answered", "The interface is enabled", "The dashboard returned 200"], answer: 1,
      explanation: "UP is an administrative state. The HTTP response confirms that the whole path works.",
    },
    {
      label: "CIDR", title: "A neighbor across the river",
      report: "The dashboard moved to another network. Our LAN spans 192.168.1.0 through 192.168.1.63. Check the prefix and watch who receives the ARP request.",
      hint: "Compare ip a with the 64 addresses reserved for this LAN. Six host bits give 2⁶ addresses. Subtract 6 from 32. Ping the remote IP, then read ip neigh.",
      question: "Why did the workstation send ARP for the remote server?",
      choices: ["The /16 made it look local", "DNS changed its MAC", "TCP rejected the route"], answer: 0,
      explanation: "With /16 both IPs start with 192.168. With /26 the destination is off-link. Ethernet needs the router’s MAC while IP still targets the server.",
    },
    {
      label: "IPv4", title: "Stranded on the LAN",
      report: "The local switch is working. Confirm the router replies, then find out which route the workstation uses for the dashboard.",
      hint: "Look for default via in ip route. The router on our LAN is 192.168.1.1. Use traceroute after applying the change.",
      question: "What is the first IP hop to the dashboard?",
      choices: ["The switch", "The DNS server", router], answer: 2,
      explanation: "The switch forwards Ethernet frames. The router forwards packets between networks and decrements the IP TTL.",
    },
    {
      label: "DNS", title: "The missing name",
      report: "The dashboard works by IP. Compare that response with the A record for painel.docas.test. Two DNS servers share the switch. Only the internal one knows our zone.",
      hint: "Compare curl by IP and nslookup by name. NXDOMAIN is a reply. Check which server answered and select the internal resolver on .53.",
      question: "What did NXDOMAIN mean in this case?",
      choices: ["The server timed out", "That resolver did not know the name", "Port 80 was closed"], answer: 1,
      explanation: "The guest resolver replied that the name did not exist in its view. The internal DNS server returns the A record for 192.168.2.20.",
    },
    {
      label: "TCP / HTTP", title: "Online, but refusing connections",
      report: "The server responds to ping. Check the name and try an HTTP request. Inspect the TCP reply before changing the service on the server.",
      hint: "A reset after SYN means the connection was refused. Check the HTTP service on the dashboard server. Look for SYN, SYN-ACK and ACK on the next test.",
      question: "What confirmed application-level recovery?",
      choices: ["HTTP 200 OK", "ICMP Echo reply", "TCP SYN"], answer: 0,
      explanation: "ICMP tests reachability. TCP establishes a connection. Only the HTTP response shows that the application handled this request.",
    },
    {
      label: "On call", title: "Shift change",
      report: "A backup profile was restored. Several things broke at once. Compare access by name and by IP. Follow each failure until the dashboard returns 200 by name.",
      hint: "Check the DNS reply and inspect ip neigh after pinging the server IP. Compare the next hop with the map. After those repairs, check for a TCP reset.",
      question: "When the gateway failed to answer ARP, what happened to the TCP SYN for the dashboard?",
      choices: ["It reached the web server", "DNS forwarded it", "It could not leave the LAN interface"], answer: 2,
      explanation: "The workstation needed the next hop’s MAC to send the Ethernet frame. DNS, routing and HTTP each had an independent fault.",
    },
  ] : [
    {
      label: "Ethernet", title: "Estação sem sinal",
      report: "Aqui é a Lia. O cabo está conectado, mas nem o roteador responde. Confira o estado da interface eth0, restabeleça o enlace e abra o painel pelo nome.",
      hint: "Rode ip link. DOWN indica que a interface está desativada. Em Configuração, mude eth0 para UP, aplique e teste o painel com curl.",
      question: "O que o estado UP de eth0 indica aqui?",
      choices: ["O DNS respondeu", "A interface está habilitada", "O painel retornou 200"], answer: 1,
      explanation: "UP indica o estado administrativo da interface. A resposta HTTP confirma que o caminho inteiro funciona.",
    },
    {
      label: "CIDR", title: "Um vizinho do outro lado do rio",
      report: "O painel mudou de rede. Nossa LAN vai de 192.168.1.0 a 192.168.1.63. Confira o prefixo da estação e observe de quem ela tenta descobrir o MAC.",
      hint: "Compare ip a com os 64 endereços da LAN. Seis bits dão 2⁶ endereços. Subtraia 6 de 32 para obter o prefixo. Use ping no IP remoto e depois ip neigh.",
      question: "Por que a estação enviou uma consulta ARP pelo IP do servidor remoto?",
      choices: ["O /16 fez o IP parecer local", "O DNS mudou o MAC", "O TCP rejeitou a rota"], answer: 0,
      explanation: "Com /16, os dois IPs começam por 192.168. Com /26, o servidor fica fora da LAN. O quadro usa o MAC do roteador e o pacote mantém o IP do servidor.",
    },
    {
      label: "IPv4", title: "Isolados na rede local",
      report: "O switch está funcionando. Confirme se o roteador responde e descubra qual rota a estação usa para chegar ao painel.",
      hint: "Procure default via em ip route. O roteador da LAN é 192.168.1.1. Depois de aplicar a mudança, experimente traceroute.",
      question: "Qual é o primeiro salto IP até o painel?",
      choices: ["O switch", "O servidor DNS", router], answer: 2,
      explanation: "O switch encaminha quadros Ethernet. O roteador encaminha pacotes entre redes e reduz o TTL do pacote IP.",
    },
    {
      label: "DNS", title: "O nome desapareceu",
      report: "O painel abre pelo IP. Compare essa resposta com o registro A de painel.docas.test. Temos dois servidores DNS. Só o interno conhece a zona das Docas.",
      hint: "Compare curl pelo IP com nslookup pelo nome. NXDOMAIN é uma resposta. Confira quem respondeu e selecione o DNS interno com final .53.",
      question: "O que NXDOMAIN indicou neste caso?",
      choices: ["A consulta expirou", "Aquele DNS desconhecia o nome", "A porta 80 estava fechada"], answer: 1,
      explanation: "O DNS de visitantes respondeu que o nome não existia na visão dele. O DNS interno fornece o registro A com o IPv4 192.168.2.20.",
    },
    {
      label: "TCP / HTTP", title: "Servidor ativo, conexão recusada",
      report: "O servidor responde ao ping. Confira o nome e tente abrir o painel. Inspecione a resposta TCP antes de alterar o serviço no servidor.",
      hint: "Um RST após o SYN indica recusa. Confira o serviço HTTP do painel. No próximo teste, procure a sequência SYN, SYN-ACK e ACK.",
      question: "Qual resposta confirmou a recuperação da aplicação?",
      choices: ["HTTP 200 OK", "ICMP Echo reply", "TCP SYN"], answer: 0,
      explanation: "ICMP testa a comunicação IP. TCP estabelece a conexão. A resposta HTTP mostra que a aplicação processou a requisição.",
    },
    {
      label: "Plantão", title: "Troca de turno",
      report: "Restauraram um perfil antigo e várias coisas falharam ao mesmo tempo. Compare o acesso pelo nome e pelo IP. Siga cada falha até o painel retornar 200 pelo nome.",
      hint: "Confira a resposta DNS e leia ip neigh após um ping ao IP do painel. Compare o próximo salto com o mapa. Depois dos reparos, procure uma recusa TCP.",
      question: "Quando o gateway não respondia ao ARP, o que acontecia com o SYN destinado ao painel?",
      choices: ["Chegava ao servidor", "O DNS o encaminhava", "Não saía pela interface da estação"], answer: 2,
      explanation: "Para enviar o quadro Ethernet, faltava o MAC do próximo salto. DNS, roteamento e HTTP tinham falhas independentes.",
    },
  ];
}

export function evidenceTasks(en: boolean): Record<Evidence, [string, string]> {
  return {
    down: [en ? "Inspect the interface" : "Inspecione a interface", "ip link"],
    prefix: [en ? "Read the prefix" : "Confira o prefixo", "ip a"],
    arpMiss: [en ? "Test the remote IP" : "Teste o IP remoto", `ping ${dashboard}`],
    local: [en ? "Test the router" : "Teste o roteador", `ping ${router}`],
    noRoute: [en ? "Check the routes" : "Confira as rotas", "ip route"],
    byIp: [en ? "Open by IP" : "Abra pelo IP", `curl http://${dashboard}`],
    nx: [en ? "Query the name" : "Consulte o nome", `nslookup ${domain}`],
    resolved: [en ? "Verify the A record" : "Verifique o registro A", `dig ${domain}`],
    refused: [en ? "Test HTTP" : "Teste o HTTP", httpTest],
    gatewayMiss: [en ? "Check the next hop" : "Teste o próximo salto", `ping ${dashboard}`],
  };
}
