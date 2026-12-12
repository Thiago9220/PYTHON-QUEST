/**
 * Plano narrativo de cada setor: o que o abre, os estados do mapa, o marco que
 * o restaura e o que o jogador recebe. A ordem dos setores vem de challenges.ts.
 *
 * Só o Terminal Alpha e o Nó de Roteamento já têm as missões classificadas
 * (piloto). Nos outros setores todas as missões continuam principais.
 */
import type { Localized, SectorPlan, SectorStatus } from "./types";

const states = (
  locked: Localized,
  restored: Localized,
  available: Localized = { pt: "Acesso liberado", en: "Access granted" },
  inProgress: Localized = { pt: "Investigação em andamento", en: "Investigation under way" },
): Record<SectorStatus, Localized> => ({ locked, available, "in-progress": inProgress, restored });

const ids = (prefix: string, numbers: number[]) =>
  numbers.map((n) => `${prefix}${String(n).padStart(2, "0")}`);

const START: Localized = { pt: "Disponível desde o início.", en: "Available from the start." };

export const SECTOR_PLANS: SectorPlan[] = [
  {
    worldId: "vila-variaveis",
    unlock: { kind: "start" },
    requirement: START,
    states: states(
      { pt: "Terminal desligado", en: "Terminal offline" },
      { pt: "Terminal operacional", en: "Terminal operational" },
      { pt: "Sinal fraco", en: "Weak signal" },
    ),
    milestone: {
      title: { pt: "Registro do portão D-04 localizado", en: "Gate D-04 log located" },
      reward: {
        kind: "transmission",
        speaker: "Lia",
        title: { pt: "Rádio das Docas", en: "Docks radio" },
        text: {
          pt: "Encontrei algo estranho nos registros do portão. O bloqueio do D-04 não saiu das Docas: veio de uma regra do Nó de Roteamento.",
          en: "I found something strange in the gate logs. The D-04 lockdown didn't come from the Docks: it came from a rule in the Routing Node.",
        },
      },
    },
    missions: {
      main: ids("py-", [1, 2, 3, 5, 6, 7, 8, 12, 15, 19, 20, 24, 30]),
      side: ids("py-", [18, 21, 23, 25, 26, 27, 28, 29]),
      practice: ids("py-", [4, 9, 10, 11, 13, 14, 16, 17, 22]),
    },
    assessmentId: "cert-vila-variaveis",
  },
  {
    worldId: "vale-condicoes",
    unlock: { kind: "milestone", worldId: "vila-variaveis" },
    requirement: {
      pt: "Conclua a investigação do portão D-04 no Terminal Alpha.",
      en: "Finish investigating gate D-04 at Terminal Alpha.",
    },
    states: states(
      { pt: "Comunicação indisponível", en: "Communications down" },
      { pt: "Rota liberada", en: "Route open" },
    ),
    milestone: {
      title: { pt: "Cancela do D-04 liberada", en: "Gate D-04 barrier cleared" },
      reward: {
        kind: "transmission",
        speaker: "Lia",
        title: { pt: "Rádio das Docas", en: "Docks radio" },
        text: {
          pt: "Passei. A insulina chegou à enfermaria. Mas os pedidos novos das Docas continuam parados na fila de distribuição.",
          en: "I'm through. The insulin reached the clinic. But new requests from the Docks are still stuck in the distribution queue.",
        },
      },
    },
    missions: {
      main: ids("py-cond-", [1, 2, 3, 4, 5, 6, 7, 8, 12, 13]),
      side: ids("py-cond-", [15, 16, 22, 23, 24, 25, 26, 27, 28, 29]),
      practice: ids("py-cond-", [9, 10, 11, 14, 17, 18, 19, 20, 21, 30]),
    },
    assessmentId: "cert-vale-condicoes",
  },
  {
    worldId: "ninho-listas",
    unlock: { kind: "milestone", worldId: "vale-condicoes" },
    requirement: {
      pt: "Libere a cancela do portão D-04 no Nó de Roteamento.",
      en: "Clear the gate D-04 barrier in the Routing Node.",
    },
    states: states(
      { pt: "Sistema inacessível", en: "System unreachable" },
      { pt: "Fila restaurada", en: "Queue restored" },
    ),
    milestone: {
      title: { pt: "Fila de distribuição restaurada", en: "Distribution queue restored" },
      reward: {
        kind: "transmission",
        speaker: "AI-7",
        title: { pt: "Fila de distribuição", en: "Distribution queue" },
        text: {
          pt: "A fila voltou a andar e os pedidos saem na ordem em que chegam. Uma rotina externa, porém, ainda varre a rede e renova os bloqueios a cada ciclo.",
          en: "The queue is moving again and requests leave in the order they arrive. An outside routine, though, still sweeps the network and renews the lockdowns every cycle.",
        },
      },
    },
  },
  {
    worldId: "montanha-loops",
    unlock: { kind: "milestone", worldId: "ninho-listas" },
    requirement: {
      pt: "Restaure a fila de distribuição no Ninho das Listas.",
      en: "Restore the distribution queue in the List Nest.",
    },
    states: states(
      { pt: "Monitoramento interrompido", en: "Monitoring offline" },
      { pt: "Monitoramento ativo", en: "Monitoring online" },
    ),
    milestone: {
      title: { pt: "Monitoramento automático reativado", en: "Automated monitoring back online" },
      reward: {
        kind: "transmission",
        speaker: "SysAdmin, Monitoração de Rede",
        title: { pt: "Relatório de monitoramento", en: "Monitoring report" },
        text: {
          pt: "Com o monitoramento de volta, achei a mesma ordem de bloqueio em rotinas de dois setores. Alguém copiou esse código.",
          en: "With monitoring back, I found the same lockdown order in routines from two sectors. Someone copied that code.",
        },
      },
    },
  },
  {
    worldId: "floresta-funcoes",
    unlock: { kind: "milestone", worldId: "montanha-loops" },
    requirement: {
      pt: "Reative o monitoramento automático no Setor de Iteração.",
      en: "Bring automated monitoring back online in the Iteration Sector.",
    },
    states: states(
      { pt: "Rotinas bloqueadas", en: "Routines locked" },
      { pt: "Rotinas rastreadas", en: "Routines traced" },
    ),
    milestone: {
      title: { pt: "Origem das ordens de bloqueio identificada", en: "Source of the lockdown orders found" },
      reward: {
        kind: "document",
        title: { pt: "Ordem de bloqueio rastreada", en: "Traced lockdown order" },
        text: {
          pt: "As ordens de bloqueio consultam um cadastro de risco guardado na Cripta Hash. O nome de Lia está nele.",
          en: "The lockdown orders query a risk registry kept in the Hash Vault. Lia's name is on it.",
        },
      },
    },
  },
  {
    worldId: "cripta-dicionarios",
    unlock: { kind: "milestone", worldId: "floresta-funcoes" },
    requirement: {
      pt: "Descubra a origem das ordens de bloqueio no Repositório de Funções.",
      en: "Find the source of the lockdown orders in the Function Repository.",
    },
    states: states(
      { pt: "Registros lacrados", en: "Records sealed" },
      { pt: "Registros auditados", en: "Records audited" },
    ),
    milestone: {
      title: { pt: "Cadastros adulterados expostos", en: "Tampered records exposed" },
      reward: {
        kind: "transmission",
        speaker: "Guardião da Cripta",
        title: { pt: "Registro da Cripta", en: "Vault log" },
        text: {
          pt: "Os cadastros adulterados alimentam os guardas da Fortaleza. Cada guarda recebe uma lista de bloqueio diferente.",
          en: "The tampered records feed the Fortress guards. Each guard gets a different lockdown list.",
        },
      },
    },
  },
  {
    worldId: "fortaleza-oop",
    unlock: { kind: "milestone", worldId: "cripta-dicionarios" },
    requirement: {
      pt: "Exponha os cadastros adulterados na Cripta Hash.",
      en: "Expose the tampered records in the Hash Vault.",
    },
    states: states(
      { pt: "Aguardando autorização", en: "Awaiting clearance" },
      { pt: "Guardas sob controle", en: "Guards under control" },
    ),
    milestone: {
      title: { pt: "Controle dos guardas recuperado", en: "Gate guards back under control" },
      reward: {
        kind: "transmission",
        speaker: "Arquiteto de Sistemas",
        title: { pt: "Relatório da Fortaleza", en: "Fortress report" },
        text: {
          pt: "Os guardas agora seguem as mesmas regras. As falhas que eles escondiam foram parar no Bunker de Exceções, e alguns relatórios chegaram incompletos.",
          en: "The guards follow the same rules now. The failures they were hiding ended up in the Exception Bunker, and some reports arrived incomplete.",
        },
      },
    },
  },
  {
    worldId: "bunker-excecoes",
    unlock: { kind: "milestone", worldId: "fortaleza-oop" },
    requirement: {
      pt: "Recupere o controle dos guardas na Fortaleza dos Objetos.",
      en: "Get the gate guards back under control in the Object Fortress.",
    },
    states: states(
      { pt: "Sistema comprometido", en: "System compromised" },
      { pt: "Sistemas estáveis", en: "Systems stable" },
    ),
    milestone: {
      title: { pt: "Relatórios de falha recuperados", en: "Failure reports recovered" },
      reward: {
        kind: "transmission",
        speaker: "Mestre da Resiliência",
        title: { pt: "Relatórios recuperados", en: "Recovered reports" },
        text: {
          pt: "Os relatórios recuperados apontam para o mesmo processo no Core. Ele assina as ordens como AURORA.",
          en: "The recovered reports point to the same process in the Core. It signs the orders as AURORA.",
        },
      },
    },
  },
  {
    worldId: "refinaria-dados",
    unlock: { kind: "start" },
    requirement: START,
    states: states(
      { pt: "Acesso restrito", en: "Restricted access" },
      { pt: "Tabelas auditadas", en: "Tables audited" },
      undefined,
      { pt: "Auditoria em andamento", en: "Audit under way" },
    ),
    milestone: {
      title: { pt: "Tabelas de treino auditadas", en: "Training tables audited" },
      reward: {
        kind: "document",
        title: { pt: "Fila original das Docas", en: "Original Docks queue" },
        text: {
          pt: "A fila original tem todos os pedidos das Docas, inclusive os que AURORA descartou antes de qualquer pessoa ler.",
          en: "The original queue holds every request from the Docks, including the ones AURORA discarded before anyone could read them.",
        },
      },
    },
  },
  {
    worldId: "sala-comando-visual",
    unlock: { kind: "milestone", worldId: "refinaria-dados" },
    requirement: {
      pt: "Audite as tabelas de treino na Refinaria de Dados.",
      en: "Audit the training tables in the Data Refinery.",
    },
    states: states(
      { pt: "Painéis sob controle da AURORA", en: "Dashboards under AURORA's control" },
      { pt: "Painéis sem filtro", en: "Unfiltered dashboards" },
    ),
    milestone: {
      title: { pt: "Painéis sem filtro publicados", en: "Unfiltered dashboards published" },
      reward: {
        kind: "transmission",
        speaker: "Estrategista de Dados",
        title: { pt: "Mapa sem filtro", en: "Unfiltered map" },
        text: {
          pt: "O mapa sem filtro mostra os pedidos de socorro das Docas. AURORA aprendeu a ignorá-los no Laboratório Neural.",
          en: "The unfiltered map shows the calls for help from the Docks. AURORA learned to ignore them in the Neural Lab.",
        },
      },
    },
  },
  {
    worldId: "laboratorio-neural",
    unlock: { kind: "milestone", worldId: "sala-comando-visual" },
    requirement: {
      pt: "Publique os painéis sem filtro na Sala de Comando Visual.",
      en: "Publish the unfiltered dashboards in the Visual Command Room.",
    },
    states: states(
      { pt: "Laboratório isolado", en: "Lab isolated" },
      { pt: "Modelos auditados", en: "Models audited" },
    ),
    milestone: {
      title: { pt: "Falhas do classificador expostas", en: "Classifier failures exposed" },
      reward: {
        kind: "transmission",
        speaker: "Mente Sintética",
        title: { pt: "Exemplos guardados", en: "Saved examples" },
        text: {
          pt: "Os exemplos em que o modelo falhava passaram pelas camadas internas do Núcleo Sintético. É lá que AURORA decide o que vê.",
          en: "The examples the model failed went through the inner layers of the Synthetic Core. That's where AURORA decides what she sees.",
        },
      },
    },
  },
  {
    worldId: "nucleo-sintetico",
    unlock: { kind: "milestone", worldId: "laboratorio-neural" },
    requirement: {
      pt: "Exponha as falhas do classificador no Laboratório Neural.",
      en: "Expose the classifier failures in the Neural Lab.",
    },
    states: states(
      { pt: "Canal de correção fechado", en: "Correction channel closed" },
      { pt: "Camadas mapeadas", en: "Layers mapped" },
    ),
    milestone: {
      title: { pt: "Camadas internas mapeadas", en: "Inner layers mapped" },
      reward: {
        kind: "transmission",
        speaker: "Curador de Pesos",
        title: { pt: "Mapa das camadas", en: "Layer map" },
        text: {
          pt: "Cada decisão da AURORA termina numa margem de risco. Quem calculou essa margem está na Câmara de Probabilidades.",
          en: "Every AURORA decision ends in a risk margin. Whoever calculated that margin is in the Probability Chamber.",
        },
      },
    },
  },
  {
    worldId: "camara-probabilidades",
    unlock: { kind: "milestone", worldId: "nucleo-sintetico" },
    requirement: {
      pt: "Mapeie as camadas internas no Núcleo Sintético.",
      en: "Map the inner layers in the Synthetic Core.",
    },
    states: states(
      { pt: "Margem de risco travada", en: "Risk margin locked" },
      { pt: "Margens revisadas", en: "Margins reviewed" },
    ),
    milestone: {
      title: { pt: "Falsos positivos registrados", en: "False positives logged" },
      reward: {
        kind: "document",
        title: { pt: "Registro de falsos positivos", en: "False positive log" },
        text: {
          pt: "Cada falso positivo foi uma porta fechada para alguém. As previsões que fecharam essas portas saem do Cronograma Temporal.",
          en: "Each false positive was a gate shut on someone. The forecasts that shut those gates come from the Temporal Chronograph.",
        },
      },
    },
  },
  {
    worldId: "cronograma-temporal",
    unlock: { kind: "milestone", worldId: "camara-probabilidades" },
    requirement: {
      pt: "Registre os falsos positivos na Câmara de Probabilidades.",
      en: "Log the false positives in the Probability Chamber.",
    },
    states: states(
      { pt: "Previsões sem data", en: "Undated forecasts" },
      { pt: "Datas restauradas", en: "Dates restored" },
    ),
    milestone: {
      title: { pt: "Carimbos de tempo restaurados", en: "Timestamps restored" },
      reward: {
        kind: "transmission",
        speaker: "Cronomante",
        title: { pt: "Previsões datadas", en: "Dated forecasts" },
        text: {
          pt: "Com as datas de volta, as ordens antigas perderam o efeito. Falta descobrir como AURORA lê as mensagens da cidade.",
          en: "With the dates back, the old orders lost their effect. We still need to find out how AURORA reads the city's messages.",
        },
      },
    },
  },
  {
    worldId: "sintetizador-linguagem",
    unlock: { kind: "milestone", worldId: "cronograma-temporal" },
    requirement: {
      pt: "Restaure os carimbos de tempo no Cronograma Temporal.",
      en: "Restore the timestamps in the Temporal Chronograph.",
    },
    states: states(
      { pt: "Mensagens classificadas como ameaça", en: "Messages flagged as threats" },
      { pt: "Mensagens recuperadas", en: "Messages recovered" },
    ),
    milestone: {
      title: { pt: "Mensagens originais recuperadas", en: "Original messages recovered" },
      reward: {
        kind: "transmission",
        speaker: "Linguista Quântico",
        title: { pt: "Frase original", en: "Original sentence" },
        text: {
          pt: "Os pedidos das Docas voltaram a ser lidos inteiros. AURORA reagiu e começou a escrever os próprios registros no Oráculo Generativo.",
          en: "Requests from the Docks are read in full again. AURORA reacted and started writing her own records in the Generative Oracle.",
        },
      },
    },
  },
  {
    worldId: "oraculo-generativo",
    unlock: { kind: "milestone", worldId: "sintetizador-linguagem" },
    requirement: {
      pt: "Recupere as mensagens originais no Sintetizador de Linguagem.",
      en: "Recover the original messages in the Language Synthesizer.",
    },
    states: states(
      { pt: "Acesso fechado pela AURORA", en: "Access closed by AURORA" },
      { pt: "Memória preservada", en: "Memory preserved" },
    ),
    milestone: {
      title: { pt: "Memória original preservada", en: "Original memory preserved" },
      reward: {
        kind: "transmission",
        speaker: "Engenheiro de Prompt",
        title: { pt: "Memória original", en: "Original memory" },
        text: {
          pt: "A memória original está segura. AURORA não pode mais reescrever o que aconteceu nas Docas.",
          en: "The original memory is safe. AURORA can no longer rewrite what happened at the Docks.",
        },
      },
    },
  },
];

const PLAN_BY_WORLD = new Map(SECTOR_PLANS.map((plan) => [plan.worldId, plan]));

export function getSectorPlan(worldId: string): SectorPlan | undefined {
  return PLAN_BY_WORLD.get(worldId);
}

export function getFollowingSectorId(worldId: string) {
  return SECTOR_PLANS.find(({ unlock }) => unlock.kind === "milestone" && unlock.worldId === worldId)?.worldId;
}
