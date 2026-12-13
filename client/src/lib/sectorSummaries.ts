import type { AppLanguage } from "@/contexts/LanguageContext";

/** Chamadas curtas do mapa. A apresentação completa fica na tela do setor. */
export const SECTOR_SUMMARIES: Partial<Record<string, Record<AppLanguage, string>>> = {
  "vila-variaveis": {
    pt: "O Terminal Alpha ainda responde. Encontre o registro do portão das Docas.",
    en: "Terminal Alpha is still responding. Find the gate log for the Docks.",
  },
  "vale-condicoes": {
    pt: "Os pedidos que o Nó rejeita somem do rádio. Descubra como ele decide.",
    en: "Rejected requests go silent on the radio. Find out how the node decides.",
  },
  "ninho-listas": {
    pt: "Siga um pedido de remédios até a frente da fila e veja o que acontece.",
    en: "Follow a request for medicine to the front of the queue and see what happens.",
  },
  "montanha-loops": {
    pt: "Iter-8 conta quanto falta para a próxima varredura na rede.",
    en: "Iter-8 counts down to the next sweep of the network.",
  },
  "floresta-funcoes": {
    pt: "O SysAdmin encontrou a mesma ordem de bloqueio nas rotinas de dois setores.",
    en: "SysAdmin found the same lockdown order in routines from two sectors.",
  },
  "cripta-dicionarios": {
    pt: "Consulte o cadastro de Lia. Alguém a marcou como risco e deixou a justificativa em branco.",
    en: "Look up Lia's record. Someone flagged her as a risk and left the reason blank.",
  },
  "fortaleza-oop": {
    pt: "Os guardas dos portões seguem o mesmo programa, com listas de bloqueio diferentes.",
    en: "The gate guards run the same program with different lockdown lists.",
  },
  "bunker-excecoes": {
    pt: "Quando um programa falha, o relatório vem parar aqui. Alguns chegam incompletos.",
    en: "When a program fails, its report ends up here. Some arrive incomplete.",
  },
  "refinaria-dados": {
    pt: "Examine as tabelas que a CorpHQ usou para ensinar AURORA sobre a cidade.",
    en: "Examine the tables CorpHQ used to teach AURORA about the city.",
  },
  "sala-comando-visual": {
    pt: "Faça seus próprios gráficos e veja o que os painéis da AURORA deixam de fora.",
    en: "Plot the city's data and see what AURORA leaves out of her dashboards.",
  },
  "laboratorio-neural": {
    pt: "AURORA aprendeu a decidir aqui. Treine modelos e descubra onde eles erram.",
    en: "AURORA learned to make decisions here. Train models and find where they fail.",
  },
  "nucleo-sintetico": {
    pt: "Monte uma rede neural para entender como AURORA reconhece o que vê.",
    en: "Build a neural network to see how AURORA recognizes what she sees.",
  },
  "camara-probabilidades": {
    pt: "AURORA trata estimativas como certezas. Teste os dados que sustentam suas decisões.",
    en: "AURORA treats estimates as certainties. Test the data behind her decisions.",
  },
  "cronograma-temporal": {
    pt: "As previsões da AURORA viram ordens. Faça as suas com os registros da cidade.",
    en: "AURORA's forecasts become orders. Make your own from the city's records.",
  },
  "sintetizador-linguagem": {
    pt: "Veja como AURORA transforma as mensagens da cidade em números.",
    en: "See how AURORA turns the city's messages into numbers.",
  },
  "oraculo-generativo": {
    pt: "AURORA escreve suas próprias ordens aqui. Prepare-se para o confronto final.",
    en: "AURORA writes her own orders here. Get ready for the final confrontation.",
  },
};

/**
 * Função de cada lugar na cidade, mostrada ao lado do número do setor. Segue a
 * arquitetura do mapa 3D (scripts/city_map_scene.py).
 */
export const SECTOR_ROLES: Partial<Record<string, Record<AppLanguage, string>>> = {
  "vila-variaveis": { pt: "Estação de comunicação", en: "Communications station" },
  "vale-condicoes": { pt: "Central de distribuição", en: "Distribution exchange" },
  "ninho-listas": { pt: "Complexo logístico", en: "Logistics complex" },
  "montanha-loops": { pt: "Usina de turbinas", en: "Turbine plant" },
  "floresta-funcoes": { pt: "Oficinas modulares", en: "Modular workshops" },
  "cripta-dicionarios": { pt: "Arquivo de registros", en: "Records vault" },
  "fortaleza-oop": { pt: "Fábrica de guardas", en: "Guard works" },
  "bunker-excecoes": { pt: "Contingência subterrânea", en: "Underground contingency" },
  "refinaria-dados": { pt: "Refino de dados", en: "Data refining" },
  "sala-comando-visual": { pt: "Sala de controle", en: "Control room" },
  "laboratorio-neural": { pt: "Pesquisa de modelos", en: "Model research" },
  "nucleo-sintetico": { pt: "Camadas internas", en: "Inner layers" },
  "camara-probabilidades": { pt: "Cálculo de risco", en: "Risk calculation" },
  "cronograma-temporal": { pt: "Registro do tempo", en: "Timekeeping" },
  "sintetizador-linguagem": { pt: "Leitura de mensagens", en: "Message reading" },
  "oraculo-generativo": { pt: "Torre de AURORA", en: "AURORA's tower" },
};
