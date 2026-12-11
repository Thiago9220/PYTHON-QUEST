import { useLanguage, type AppLanguage } from "@/contexts/LanguageContext";
import { getSpeakerAvatar, localizeSpeaker } from "@/lib/campaignStory";

type Lab = "git" | "docker" | "network" | "cybersec";
type GuideCopy = {
  speaker: string;
  name?: string;
  steps: Partial<Record<string, Record<AppLanguage, string>>>;
};

const GUIDES: Record<Lab, GuideCopy> = {
  git: {
    speaker: "SysAdmin, Monitoração de Rede",
    name: "SysAdmin",
    steps: {
      init: {
        pt: "O README e o arquivo Python já estão na pasta. Digite o comando da dica no terminal e pressione Enter. Isso cria o repositório onde vamos guardar as versões.",
        en: "The README and Python file are already in the folder. Type the command from the hint and press Enter. That creates the repository where we'll save versions.",
      },
      config: {
        pt: "Repositório criado. Agora configure quem assina os commits. Pode usar um nome e um e-mail fictícios neste laboratório.",
        en: "The repository is ready. Set the name and email that will appear on your commits. You can use a made-up identity in this lab.",
      },
      add: {
        pt: "A identidade já está configurada. Prepare os arquivos e olhe o painel Staging area. Ali você confere o que vai entrar no próximo commit.",
        en: "Your identity is set. Stage the files, then look at the staging area. It shows what will go into the next commit.",
      },
      commit: {
        pt: "Os arquivos estão preparados. Grave essa versão e confira o grafo de commits. Uma mensagem curta sobre a mudança ajuda quem ler o histórico depois.",
        en: "The files are staged. Save this version and check the commit graph. A short message about the change helps whoever reads the history later.",
      },
      remote: {
        pt: "O primeiro commit já aparece no grafo. Agora cadastre um destino para a cópia do projeto. Use um endereço de exemplo, já que o GitHub aqui é simulado.",
        en: "The first commit is on the graph. Give the project a destination for its copy. Use an example address since GitHub is simulated here.",
      },
      push: {
        pt: "O destino está cadastrado como origin. Envie a versão da main. O commit já está salvo no repositório local.",
        en: "The destination is registered as origin. Send the version on main. The commit is already saved in the local repository.",
      },
      done: {
        pt: "A cópia chegou ao destino. No próximo nível, vamos abrir uma branch para investigar uma mudança.",
        en: "The copy reached its destination. Next we'll open a branch to investigate a change.",
      },
    },
  },
  docker: {
    speaker: "Arquiteto de Sistemas",
    steps: {
      pull: {
        pt: "Vamos preparar o servidor de teste. Digite o comando da dica no terminal. A imagem do nginx vai aparecer na lista de imagens locais.",
        en: "Let's set up the test server. Enter the hint command in the terminal. The nginx image will appear in the local image list.",
      },
      run: {
        pt: "A imagem chegou. Rode um contêiner a partir dela e acompanhe o painel de contêineres. A imagem é a base que você pode reutilizar.",
        en: "The image is here. Start a container from it and watch the container panel. The image is the base you can reuse.",
      },
      ps: {
        pt: "O servidor já está rodando. Ao listar os contêineres ativos, anote o nome ou o ID. Você vai usar um deles para parar a instância.",
        en: "The server is running. When you list the active containers, note the name or ID. You'll use one of them to stop the instance.",
      },
      stop: {
        pt: "Use o nome ou ID que apareceu na saída. Depois de parar o servidor, confira a mudança de estado no painel.",
        en: "Use the name or ID from the output. After stopping the server, check how its status changes on the panel.",
      },
      rm: {
        pt: "O contêiner está parado. Remova essa instância do painel. A imagem continua disponível para criar outra quando precisar.",
        en: "The container is stopped. Remove that instance. The image stays available so you can start another one when you need it.",
      },
      done: {
        pt: "A bancada ficou livre para outro teste. No próximo nível, você vai montar uma imagem própria a partir de um Dockerfile.",
        en: "The bench is clear for another test. In the next level, you'll build your own image from a Dockerfile.",
      },
    },
  },
  network: {
    speaker: "Lia",
    steps: {
      ifconfig: {
        pt: "Antes de procurar o painel das Docas no mapa, descubra o endereço da sua estação. Rode o comando da dica e procure o endereço junto da interface de rede.",
        en: "Before looking for the Docks dashboard on the map, find your workstation's address. Run the hint command and look for the address beside the network interface.",
      },
      "ping-gw": {
        pt: "Agora você sabe de onde a mensagem parte. Confira se o gateway responde. Se responder, procure o roteador no mapa do laboratório.",
        en: "You know where the message starts. Check whether the gateway replies. If it does, look for the router on the lab map.",
      },
      arp: {
        pt: "O gateway respondeu. A tabela de vizinhos relaciona endereços IP e MAC que a estação já aprendeu na rede local.",
        en: "The gateway replied. The neighbor table pairs IP and MAC addresses that your workstation has learned on the local network.",
      },
      trace: {
        pt: "Agora acompanhe os saltos da rota. O primeiro costuma ser o gateway que acabamos de conferir.",
        en: "Now follow the hops along the route. The first one is usually the gateway we just checked.",
      },
      done: {
        pt: "Já sabemos por onde a estação sai da rede local. No próximo nível, vamos descobrir por que o painel abre pelo IP e falha pelo nome.",
        en: "We know how the workstation reaches beyond the local network. Next we'll find out why the dashboard opens by IP and fails by name.",
      },
    },
  },
  cybersec: {
    speaker: "AI-7",
    steps: {
      principles: {
        pt: "Comece pelos princípios de segurança. Pense em quem deve ler os dados, quem pode alterá-los e quando eles precisam estar disponíveis.",
        en: "Start with the security principles. Think about who should read the data, who can change it, and when it needs to be available.",
      },
      inventory: {
        pt: "Agora abra o inventário do laboratório. Comece pelo dono e pela função de cada equipamento. Assim você consegue decidir o que proteger primeiro.",
        en: "Now open the lab inventory. Start with the owner and purpose of each device. That will help you decide what to protect first.",
      },
      risk: {
        pt: "Ao registrar o risco, descreva o que poderia acontecer, quem seria afetado e qual controle reduziria o impacto.",
        en: "When you record the risk, note what could happen, who would be affected, and which control would reduce the impact.",
      },
      done: {
        pt: "O primeiro registro está pronto. A equipe pode usá-lo para decidir que proteção aplicar e como conferir se ela funciona.",
        en: "The first record is ready. The team can use it to decide which protection to apply and how to check that it works.",
      },
    },
  },
};

type Props = {
  lab: Lab;
  levelId: number;
  missionId?: string;
  levelDone: boolean;
};

export function LabGuide({ lab, levelId, missionId, levelDone }: Props) {
  const { lang } = useLanguage();
  if (levelId !== 1) return null;

  const { speaker, name, steps } = GUIDES[lab];
  const text = steps[levelDone ? "done" : missionId ?? ""]?.[lang];
  if (!text) return null;

  const displayName = name ?? localizeSpeaker(speaker, lang);
  return (
    <div role="status" className="mt-3 flex items-start gap-3 border-t border-slate-700/70 pt-3">
      <img src={getSpeakerAvatar(speaker, lang)} alt="" width={40} height={40} className="size-10 shrink-0 rounded-md object-cover" />
      <div>
        <p className="text-xs font-semibold text-slate-200">{displayName}</p>
        <p className="mt-1 max-w-prose text-sm leading-relaxed text-slate-300">{text}</p>
      </div>
    </div>
  );
}
