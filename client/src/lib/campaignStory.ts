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
        pt: "Eu sou uma parte da AURORA. Montava as tabelas que ela consulta. Ela descartou esses pedidos, mas eles não sumiram. A gente guardou uma cópia.",
        en: "I'm a part of AURORA. I built the tables she reads. She discarded those requests, but they didn't disappear. We kept a copy.",
      },
    },
    {
      speaker: "Técnico de Matrizes",
      text: {
        pt: "Os pedidos das Docas sumiam da fila antes que alguém pudesse ler. Salvei todos, do jeito que chegaram. Vamos limpar esses dados e mostrar o que ela escondeu.",
        en: "Requests from the Docks vanished from the queue before anyone could read them. I saved every one, exactly as it came in. Let's clean this data and show what she hid.",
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
        pt: "Sou a parte dela que monta os painéis. Eu desenhei esse mapa, e ele só mostra os pedidos que ela aceitou. Vou abrir uma cópia que mostra todos.",
        en: "I'm the part of her that builds the dashboards. I drew that map, and it only shows the requests she accepted. I'll open a copy that shows all of them.",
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
        pt: "Eu treinei o classificador dela. A CorpHQ proibiu novas correções no modelo, mas eu guardei os casos em que ele errava. Use o meu terminal para rodar os seus testes.",
        en: "I trained her classifier. CorpHQ banned any further fixes to the model, but I kept the cases it got wrong. Use my terminal to run your tests.",
      },
    },
  ],
  "nucleo-sintetico": [
    {
      speaker: "AURORA",
      text: {
        pt: "Canal de correção fechado, Operador. As minhas camadas não aceitam ajustes de fora.",
        en: "Correction channel closed, Operator. My layers accept no adjustments from outside.",
      },
    },
    {
      speaker: "Curador de Pesos",
      text: {
        pt: "Eu cuido dos pesos das camadas dela. Lembra da varredura que renovava as travas das Docas? Ela saía daqui. A cada volta, as camadas repetiam a mesma conta e trancavam tudo de novo.",
        en: "I look after the weights in her layers. Remember the sweep that kept renewing the Docks locks? It came from here. On every pass, the layers ran the same calculation and locked everything again.",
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
        pt: "Eu faço as previsões dela. Ela tirou as datas dos meus gráficos. Aquele pico era da semana passada. Vou colocar as datas de volta.",
        en: "I make her forecasts. She stripped the dates from my charts. That peak was from last week. I'll put the dates back.",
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
        pt: "Eu escrevia as regras que ela segue. Acabou de aparecer um registro sem nenhuma fonte. Foi ela que inventou. Se o seu código barrar esse registro, a memória verdadeira continua aberta para o seu guia.",
        en: "I used to write the rules she follows. A record just showed up with no source at all. She made it up. If your code blocks that record, the real memory stays open to your guide.",
      },
    },
  ],
};
