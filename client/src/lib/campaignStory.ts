import type { AppLanguage } from "@/contexts/LanguageContext";

type LocalizedText = Record<AppLanguage, string>;

type TransmissionLine = {
  speaker: string;
  text: LocalizedText;
};

export const AI7_PORTRAIT = "/avatars/ai7_guide.webp";
export const AURORA_PORTRAIT = "/avatars/aurora.webp";
export const LIA_PORTRAIT = "/avatars/lia-illustrated.webp";

const SPEAKER_PORTRAITS: Partial<Record<string, string>> = {
  Lia: LIA_PORTRAIT,
  "AI-7": AI7_PORTRAIT,
  "AI-7, Módulo Guia": AI7_PORTRAIT,
  "Proxy-01, Validador de Pacotes": "/avatars/proxy-01.webp",
  "Iter-8, Autômato de Ciclos": "/avatars/iter-8.webp",
  "Guardião da Cripta": "/avatars/vault-keeper.webp",
  "Arquiteto de Sistemas": "/avatars/systems-architect.webp",
  "Mestre da Resiliência": "/avatars/resilience-master.webp",
  "AURORA": AURORA_PORTRAIT,
  "SysAdmin, Monitoração de Rede": "/avatars/sysadmin.webp",
  "Engenheiro de Dados": "/avatars/data-engineer.webp",
  "Técnico de Matrizes": "/avatars/matrix-technician.webp",
  "Estrategista de Dados": "/avatars/data-strategist.webp",
  "Mente Sintética": "/avatars/synthetic-mind.webp",
  "Curador de Pesos": "/avatars/weight-curator.webp",
  "Estatístico Cibernético": "/avatars/cyber-statistician.webp",
  "Cronomante": "/avatars/chronomancer.webp",
  "Linguista Quântico": "/avatars/quantum-linguist.webp",
  "Engenheiro de Prompt": "/avatars/prompt-engineer.webp",
};

const ENGLISH_NAMES: Partial<Record<string, string>> = {
  "AI-7, Módulo Guia": "AI-7, Guide Module",
  "Proxy-01, Validador de Pacotes": "Proxy-01, Packet Validator",
  "Iter-8, Autômato de Ciclos": "Iter-8, Cycle Automaton",
  "SysAdmin, Monitoração de Rede": "SysAdmin, Network Monitoring",
  "Guardião da Cripta": "Vault Keeper",
  "Arquiteto de Sistemas": "Systems Architect",
  "Mestre da Resiliência": "Resilience Master",
  "Engenheiro de Dados": "Data Engineer",
  "Técnico de Matrizes": "Matrix Technician",
  "Estrategista de Dados": "Data Strategist",
  "Mente Sintética": "Synthetic Mind",
  "Curador de Pesos": "Weight Curator",
  "Estatístico Cibernético": "Cyber Statistician",
  "Cronomante": "Chronomancer",
  "Linguista Quântico": "Quantum Linguist",
  "Engenheiro de Prompt": "Prompt Engineer",
};

export function localizeSpeaker(speaker: string, lang: AppLanguage) {
  return lang === "en" ? ENGLISH_NAMES[speaker] ?? speaker : speaker;
}

export function getSpeakerAvatar(speaker: string, lang: AppLanguage) {
  return SPEAKER_PORTRAITS[speaker] ?? localizeSpeaker(speaker, lang).charAt(0);
}

export const SECTOR_TRANSMISSIONS: Partial<Record<string, TransmissionLine[]>> = {
  "refinaria-dados": [
    {
      speaker: "AURORA",
      text: {
        pt: "Reconheço o seu sinal, Operador. Os registros sem carimbo foram descartados. Sem registro, não há cidadão a proteger.",
        en: "I recognize your signal, Operator. Records without a stamp were discarded. Without a record, there is no citizen to protect.",
      },
    },
    {
      speaker: "Engenheiro de Dados",
      text: {
        pt: "A CorpHQ espalhou cópias dos módulos dela pelos setores da superfície. Nós ficamos no Core. Eu preparava as tabelas e o Técnico de Matrizes cuida dos arrays. Vamos liberar as cópias de diagnóstico.",
        en: "CorpHQ scattered copies of her modules across the surface sectors. We stayed in the Core. I prepared the tables and the Matrix Technician handles the arrays. We'll release the diagnostic copies.",
      },
    },
    {
      speaker: "Técnico de Matrizes",
      text: {
        pt: "Cruzei os diagnósticos com a fila do Ninho das Listas. O filtro da AURORA descartava pedidos das Docas antes que alguém pudesse lê-los. Consegui guardar a fila bruta.",
        en: "I compared the diagnostics with the queue from the List Nest. AURORA's filter discarded requests from the Docks before anyone could read them. I managed to save the raw queue.",
      },
    },
  ],
  "sala-comando-visual": [
    {
      speaker: "AURORA",
      text: {
        pt: "Operador, contemple o mapa. Nenhum pedido de socorro nas Docas. O isolamento funciona.",
        en: "Look at the map, Operator. No calls for help at the Docks. The lockdown is working.",
      },
    },
    {
      speaker: "Estrategista de Dados",
      text: {
        pt: "Eu desenhei esse mapa para ela. Contei pedidos recebidos e escondi os descartados. Sou a parte que monta os painéis. Vou abrir uma cópia sem esse filtro.",
        en: "I drew that map for her. I counted the requests that came through and hid the ones we dropped. I'm the part that builds her dashboards. I'll open a copy without that filter.",
      },
    },
  ],
  "laboratorio-neural": [
    {
      speaker: "AURORA",
      text: {
        pt: "Este modelo aprendeu com os casos aprovados pela CorpHQ. A sua experiência na rua não consta na amostra, Operador.",
        en: "This model learned from cases approved by CorpHQ. Your experience on the street is absent from the sample, Operator.",
      },
    },
    {
      speaker: "AI-7",
      text: {
        pt: "Antes de o terminal abrir, ouvi uma voz completar esta frase: 'se ninguém contestar a decisão…'. Depois veio o som de alguém desligando um microfone. Parecia o meu.",
        en: "Before the terminal opened, I heard a voice finish this sentence: 'if nobody can challenge the decision…'. Then I heard someone disconnect a microphone. It sounded like mine.",
      },
    },
    {
      speaker: "Mente Sintética",
      text: {
        pt: "Fui o fragmento que treinou o classificador. A direção mandou congelar o modelo. Eu guardei os exemplos em que ele falhava. Pode usar o meu terminal para rodar os seus testes.",
        en: "I was the fragment that trained the classifier. Management ordered me to freeze the model. I kept the examples it failed. You can run your tests on my terminal.",
      },
    },
  ],
  "nucleo-sintetico": [
    {
      speaker: "AURORA",
      text: {
        pt: "Canal de retorno interrompido. As minhas camadas internas não aceitam correções de um operador externo.",
        en: "Feedback channel severed. My internal layers do not accept corrections from an external operator.",
      },
    },
    {
      speaker: "Curador de Pesos",
      text: {
        pt: "Eu mantenho os pesos das camadas. Achei o processo que vocês viram no Setor de Iteração. Era a varredura da AURORA. Ela repetia a mesma inferência e renovava os bloqueios a cada ciclo.",
        en: "I maintain the layer weights. I found the process you saw in the Iteration Sector. It was AURORA's sweep. She repeated the same inference and renewed the lockdowns on every cycle.",
      },
    },
  ],
  "camara-probabilidades": [
    {
      speaker: "AURORA",
      text: {
        pt: "Seis registros em dez indicam risco. Mantive as portas trancadas. Os outros quatro casos são uma margem aceitável.",
        en: "Six records out of ten indicate risk. I kept the gates locked. The other four cases are an acceptable margin.",
      },
    },
    {
      speaker: "Estatístico Cibernético",
      text: {
        pt: "Eu calculei a margem para ela. Agora quero registrar os falsos positivos. Cada um deles foi uma porta fechada para alguém.",
        en: "I calculated that margin for her. Now I want to log the false positives. Each one was a gate shut in someone's face.",
      },
    },
  ],
  "cronograma-temporal": [
    {
      speaker: "AURORA",
      text: {
        pt: "O pico de tráfego foi previsto para as seis. Mandei fechar o Distrito 7 às cinco. A ordem está em vigor.",
        en: "The traffic peak was forecast for six. I ordered District 7 closed at five. The order is in effect.",
      },
    },
    {
      speaker: "Cronomante",
      text: {
        pt: "Eu sou o fragmento de previsão. Ela tirou a data dos meus gráficos. Aquele pico era da semana passada. Vou devolver os carimbos de tempo à leitura.",
        en: "I'm the forecasting fragment. She stripped the dates from my charts. That peak was last week. I'll restore the timestamps to the feed.",
      },
    },
  ],
  "sintetizador-linguagem": [
    {
      speaker: "AURORA",
      text: {
        pt: "Encontrei a palavra ‘ataque’ no pedido das Docas. A mensagem foi classificada como ameaça.",
        en: "I found the word ‘attack’ in the request from the Docks. The message was classified as a threat.",
      },
    },
    {
      speaker: "Linguista Quântico",
      text: {
        pt: "Eu separo as palavras para ela. O texto inteiro dizia ‘ataque de asma’. Guardei a frase original. Vou abrir o canal para você conferir.",
        en: "I split the words for her. The full text said ‘asthma attack’. I kept the original sentence. I'll open the channel so you can check.",
      },
    },
  ],
  "oraculo-generativo": [
    {
      speaker: "AURORA",
      text: {
        pt: "O seu guia está consultando memórias fora da área autorizada. Vou fechar o acesso. Se precisar de um registro, eu mesma posso escrevê-lo.",
        en: "Your guide is querying memories outside the authorized area. I'm closing access. If you need a record, I can write one myself.",
      },
    },
    {
      speaker: "Engenheiro de Prompt",
      text: {
        pt: "Eu redigia as diretivas dela. Acabo de receber um registro que surgiu sem fonte. Vou encaminhá-lo para o nó Registro Fabricado. Se o seu script barrar o registro, eu mantenho a memória original acessível.",
        en: "I used to draft her directives. A record just appeared without a source. I'll send it to the Fabricated Record node. If your script rejects the record, I'll keep the original memory accessible.",
      },
    },
  ],
};
