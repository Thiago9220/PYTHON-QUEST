import type { BossChallenge } from "../types";

type MiniBossText = {
  title: string;
  codename: string;
  intro: string;
  finalStory: string;
  actTitle: string;
  narrative: string;
  objectives: [string, string];
  hint: string;
};

type MiniBossMission = {
  pt: MiniBossText;
  en: MiniBossText;
  setupCode: string;
  checks: [string, string];
  expectedOutput: string;
};

const MISSIONS: Record<string, MiniBossMission> = {
  "refinaria-dados": {
    pt: {
      title: "Filtro de Descarte",
      codename: "Fila das Docas",
      intro: "AURORA: 'Pedidos sem carimbo serão apagados.' O Engenheiro de Dados segura a fila aberta. Você tem uma cópia da fila original para trabalhar.",
      finalStory: "O Engenheiro de Dados deixou a fila de emergência ativa. O primeiro pedido recuperado é o de Lia. O registro traz o horário exato em que a carga foi barrada.",
      actTitle: "Recuperar a fila",
      narrative: "Cada item de `registros` é uma tupla (setor, pedido). Escreva `recuperar_pedidos(registros, setor)` para devolver, em ordem, os pedidos do setor indicado, sem espaços nas pontas. Descarte pedidos vazios e imprima o resultado para 'Docas'.",
      objectives: ["Recupera os pedidos das Docas", "Limpa espaços e funciona para outro setor"],
      hint: "Use .strip() no pedido e mantenha o item se o setor bater e o texto limpo não estiver vazio.",
    },
    en: {
      title: "Discard Filter",
      codename: "Docks Queue",
      intro: "AURORA: 'Unstamped requests will be purged.' The Data Engineer holds the queue open. You have a copy of the original queue to work with.",
      finalStory: "The Data Engineer kept the emergency queue online. The first recovered request is Lia's. The record shows exactly when the delivery was stopped.",
      actTitle: "Recover the queue",
      narrative: "Each item in `records` is a (sector, request) tuple. Write `recover_requests(records, sector)` to return requests for the given sector in order, with surrounding whitespace removed. Drop empty requests and print the result for 'Docks'.",
      objectives: ["Recovers the Docks requests", "Trims whitespace and works for another sector"],
      hint: "Use .strip() on the request and keep the item if the sector matches and the trimmed text contains something.",
    },
    setupCode: "registros = [('Docas', ' insulina '), ('Centro', 'energia'), ('Docas', ' '), ('Docas', 'enfermaria')]\n",
    expectedOutput: "['insulina', 'enfermaria']",
    checks: [
      "recuperar_pedidos(registros, 'Docas') == ['insulina', 'enfermaria']",
      "recuperar_pedidos([('B', ' abc '), ('A', 'x'), ('B', ''), ('B', 'z')], 'B') == ['abc', 'z'] and recuperar_pedidos([], 'B') == []",
    ],
  },
  "sala-comando-visual": {
    pt: {
      title: "Painel Cego",
      codename: "Contagem parcial",
      intro: "AURORA apaga a série de solicitações descartadas. O Estrategista de Dados congela os números antes que o painel seja atualizado.",
      finalStory: "O painel recuperou a série ausente. O Estrategista mantém os descartes visíveis. Agora o mapa mostra pedidos de socorro nas Docas.",
      actTitle: "Restaurar a série",
      narrative: "O painel guarda (recebidos, descartados) por setor. Escreva `total_por_setor(painel)` para devolver um dicionário com a soma das duas contagens de cada setor. Imprima o resultado para `painel`.",
      objectives: ["Restaura os descartes no total das Docas", "Produz os totais para outros painéis"],
      hint: "Percorra painel.items(), desempacote as duas contagens e some os valores para cada chave.",
    },
    en: {
      title: "Blind Dashboard",
      codename: "Partial Count",
      intro: "AURORA wipes the series of discarded requests. The Data Strategist freezes the numbers before the dashboard refreshes.",
      finalStory: "The dashboard has its missing series back. The Data Strategist keeps discarded requests visible. The map now shows calls for help at the Docks.",
      actTitle: "Restore the series",
      narrative: "The dashboard stores (received, discarded) by sector. Write `total_by_sector(panel)` to return a dictionary with the sum of both counts for each sector. Print the result for `panel`.",
      objectives: ["Restores discarded requests to the Docks total", "Produces totals for other dashboards"],
      hint: "Walk through panel.items(), unpack the two counts, and add them for each key.",
    },
    setupCode: "painel = {'Docas': (0, 8), 'Centro': (3, 1)}\n",
    expectedOutput: "{'Docas': 8, 'Centro': 4}",
    checks: [
      "total_por_setor(painel) == {'Docas': 8, 'Centro': 4}",
      "total_por_setor({'X': (4, 0), 'Y': (2, 5)}) == {'X': 4, 'Y': 7} and total_por_setor({}) == {}",
    ],
  },
  "laboratorio-neural": {
    pt: {
      title: "Classificador de Quarentena",
      codename: "Amostra de auditoria",
      intro: "AURORA sela o classificador. A Mente Sintética abre a amostra de auditoria. Uma das linhas é o perfil de Lia, que foi marcado como ameaça.",
      finalStory: "A Mente Sintética anexou os falsos positivos ao relatório e liberou a amostra para revisão. O rótulo no perfil de Lia agora tem uma origem rastreável.",
      actTitle: "Encontrar falsos positivos",
      narrative: "Em `previstos` e `reais`, 1 significa ameaça e 0 significa seguro. Escreva `falsos_positivos(previstos, reais)` para devolver a lista de índices em que a previsão é 1 e o valor real é 0. Imprima o resultado para a amostra.",
      objectives: ["Identifica os falsos positivos da amostra", "Ignora acertos e falsos negativos"],
      hint: "Use enumerate(zip(previstos, reais)) para ler os dois rótulos com o índice.",
    },
    en: {
      title: "Quarantine Classifier",
      codename: "Audit Sample",
      intro: "AURORA seals the classifier. Synthetic Mind opens the audit sample. One row is Lia's profile, which was flagged as a threat.",
      finalStory: "Synthetic Mind attached the false positives to the report and released the sample for review. The label on Lia's profile can now be traced to its source.",
      actTitle: "Find false positives",
      narrative: "In `predicted_values` and `actual_values`, 1 means threat and 0 means safe. Write `false_positives(predicted_values, actual_values)` to return the indices where the prediction is 1 and the actual value is 0. Print the result for the sample.",
      objectives: ["Identifies the sample's false positives", "Ignores correct predictions and false negatives"],
      hint: "Use enumerate(zip(predicted_values, actual_values)) to read both labels together with their index.",
    },
    setupCode: "previstos = [1, 0, 1, 1]\nreais = [0, 1, 1, 0]\n",
    expectedOutput: "[0, 3]",
    checks: [
      "falsos_positivos(previstos, reais) == [0, 3]",
      "falsos_positivos([0, 1, 1], [0, 1, 0]) == [2] and falsos_positivos([1, 0], [1, 1]) == []",
    ],
  },
  "nucleo-sintetico": {
    pt: {
      title: "Sentinela de Ativação",
      codename: "Varredura recorrente",
      intro: "O Curador de Pesos duplicou o neurônio que dispara a varredura. AURORA tenta apagar a cópia. Reproduza a saída para congelar a prova.",
      finalStory: "A cópia reproduziu o disparo da varredura. O Curador de Pesos preservou o cálculo e isolou o canal de diagnóstico. AURORA perdeu acesso a esse canal.",
      actTitle: "Reproduzir a ativação",
      narrative: "Escreva `ativar(entradas, pesos, vies)`: some os produtos de cada entrada pelo peso correspondente e adicione o viés. A saída ReLU é 0 se o resultado for negativo. Imprima a ativação do neurônio fornecido.",
      objectives: ["Reproduz a saída do neurônio", "Aplica a ReLU a valores positivos e negativos"],
      hint: "Use zip para parear entradas e pesos, sum para o total e max para o limite inferior.",
    },
    en: {
      title: "Activation Sentinel",
      codename: "Recurring Sweep",
      intro: "The Weight Curator copied the neuron that triggers the sweep. AURORA tries to erase the copy. Reproduce its output to preserve the evidence.",
      finalStory: "The copy reproduced the sweep trigger. The Weight Curator preserved the calculation and isolated the diagnostic channel. AURORA lost access to that channel.",
      actTitle: "Reproduce the activation",
      narrative: "Write `activate(inputs, weights, bias)`: add the products of each input and its corresponding weight, then add the bias. The ReLU output is 0 if the result is negative. Print the activation for the supplied neuron.",
      objectives: ["Reproduces the neuron's output", "Applies ReLU to positive and negative values"],
      hint: "Use zip to pair inputs and weights, sum for the total, and max for the lower bound.",
    },
    setupCode: "entradas = [2, 3]\npesos = [4, -1]\nvies = -2\n",
    expectedOutput: "3",
    checks: [
      "ativar(entradas, pesos, vies) == 3",
      "ativar([2, 1], [-4, 1], 2) == 0 and ativar([1, 2, 3], [1, 2, 3], 1) == 15",
    ],
  },
  "camara-probabilidades": {
    pt: {
      title: "Margem Aceitável",
      codename: "Falsos positivos",
      intro: "AURORA quer arquivar as situações fora da margem. O Estatístico Cibernético precisa de uma taxa para anexar as ocorrências ao relatório.",
      finalStory: "A taxa entrou no relatório. O Estatístico marcou os bloqueios indevidos para revisão. Cada linha voltou a ter um setor, um rosto e um pedido.",
      actTitle: "Medir os bloqueios incorretos",
      narrative: "Em `decisoes`, cada par é (previsão, valor real), com 1 para ameaça e 0 para seguro. Escreva `taxa_falsos_positivos(decisoes)` para dividir os falsos positivos pelo total de casos realmente seguros. Retorne 0 se não houver casos seguros. Imprima a taxa da amostra.",
      objectives: ["Calcula a taxa entre casos seguros", "Trata amostras sem casos seguros"],
      hint: "Selecione primeiro os pares cujo valor real é 0. Conte quantos deles têm previsão 1.",
    },
    en: {
      title: "Acceptable Margin",
      codename: "False Positives",
      intro: "AURORA wants to archive the cases outside the margin. The Cyber Statistician needs a rate to attach the incidents to the report.",
      finalStory: "The rate is in the report. The Statistician flagged the wrongful lockdowns for review. Every row has a sector, a face, and a request again.",
      actTitle: "Measure wrongful lockdowns",
      narrative: "Each pair in `decisions` is (prediction, actual value), with 1 for threat and 0 for safe. Write `false_positive_rate(decisions)` to divide false positives by the total number of actually safe cases. Return 0 if there are no safe cases. Print the sample rate.",
      objectives: ["Computes the rate among safe cases", "Handles samples with no safe cases"],
      hint: "First select the pairs whose actual value is 0. Count how many of those have a prediction of 1.",
    },
    setupCode: "decisoes = [(1, 0), (0, 0), (1, 1), (0, 1)]\n",
    expectedOutput: "0.5",
    checks: [
      "taxa_falsos_positivos(decisoes) == 0.5 and taxa_falsos_positivos([(1, 0), (1, 0)]) == 1",
      "taxa_falsos_positivos([(0, 1), (1, 1)]) == 0 and taxa_falsos_positivos([]) == 0",
    ],
  },
  "cronograma-temporal": {
    pt: {
      title: "Previsão Carimbada",
      codename: "Tráfego do Distrito 7",
      intro: "AURORA tenta aplicar a ordem prevista para as seis. O Cronomante devolve os horários à série. Compare o movimento recente com o pico antigo.",
      finalStory: "O Cronomante publicou a janela atual ao lado do pico antigo. A ordem perdeu validade. Ele enviou o registro ao posto de controle do Distrito 7.",
      actTitle: "Calcular a janela recente",
      narrative: "Os valores de `trafego` vão do mais antigo ao mais recente. Escreva `media_recente(serie, janela)` para calcular a média das últimas `janela` observações, usando as disponíveis se a série for mais curta. Para janela menor que 1 ou série vazia, retorne 0. Imprima a média das últimas duas observações.",
      objectives: ["Calcula a média da janela mais recente", "Trata uma janela maior que a série ou inválida"],
      hint: "Escolha a janela com um slice negativo. Divida a soma pelo tamanho do trecho selecionado.",
    },
    en: {
      title: "Dated Forecast",
      codename: "District 7 Traffic",
      intro: "AURORA tries to enforce the order forecast for six. The Chronomancer restores the timestamps. Compare recent movement with the old peak.",
      finalStory: "The Chronomancer published the current window next to the old peak. The order expired. He sent the record to the District 7 checkpoint.",
      actTitle: "Calculate the recent window",
      narrative: "Values in `traffic` run from oldest to newest. Write `recent_average(series, window_size)` to average the last `window_size` observations, using those available if the series is shorter. For a window smaller than 1 or an empty series, return 0. Print the mean of the last two observations.",
      objectives: ["Computes the mean of the most recent window", "Handles oversized and invalid windows"],
      hint: "Select the window with a negative slice. Divide the sum by the size of the selected slice.",
    },
    setupCode: "trafego = [90, 120, 8, 12]\n",
    expectedOutput: "10",
    checks: [
      "media_recente(trafego, 2) == 10 and media_recente(trafego, 1) == 12",
      "media_recente([2, 4], 5) == 3 and media_recente([], 2) == 0 and media_recente([2], 0) == 0 and media_recente([2], -1) == 0",
    ],
  },
  "sintetizador-linguagem": {
    pt: {
      title: "Interpretação Literal",
      codename: "Pedido de socorro",
      intro: "O Linguista Quântico liberou o texto original. AURORA tenta descartar o restante da frase. Preserve a sequência de palavras que dá contexto ao pedido.",
      finalStory: "O Linguista devolveu o pedido classificado como ameaça ao canal de emergência. As Docas finalmente receberam uma confirmação humana.",
      actTitle: "Recuperar o contexto",
      narrative: "Escreva `buscar_expressao(texto, expressao)` para devolver True quando a expressão completa aparecer como palavras consecutivas no texto, ignorando maiúsculas e minúsculas. As entradas não têm pontuação. Uma expressão vazia deve devolver False. Imprima o resultado para a amostra.",
      objectives: ["Encontra a expressão completa no pedido", "Rejeita palavras parciais, fora de ordem ou ausentes"],
      hint: "Separe ambas as strings com .lower().split() e compare a sequência buscada com fatias do mesmo tamanho.",
    },
    en: {
      title: "Literal Reading",
      codename: "Call for Help",
      intro: "The Quantum Linguist released the original text. AURORA tries to discard the rest of the sentence. Preserve the word sequence that gives the request context.",
      finalStory: "The Linguist returned the request flagged as a threat to the emergency channel. The Docks finally received a human acknowledgment.",
      actTitle: "Recover the context",
      narrative: "Write `find_expression(text, expression)` to return True when the full phrase appears as consecutive words in the text, ignoring case. Inputs contain no punctuation. An empty phrase should return False. Print the result for the sample.",
      objectives: ["Finds the full phrase in the request", "Rejects partial, reordered, or missing words"],
      hint: "Split both strings with .lower().split() and compare the target sequence against slices of the same length.",
    },
    setupCode: "texto = 'Paciente com ATAQUE de asma nas Docas'\nexpressao = 'ataque de asma'\n",
    expectedOutput: "True",
    checks: [
      "buscar_expressao(texto, expressao) is True and buscar_expressao('um caso grave', 'CASO GRAVE') is True",
      "buscar_expressao('contraataque de asma', expressao) is False and buscar_expressao('ataque asma de', expressao) is False and buscar_expressao(texto, '') is False",
    ],
  },
};

function createMiniBoss(worldId: string, mission: MiniBossMission): BossChallenge {
  const { pt } = mission;
  return {
    id: `mini-${worldId}`,
    worldId,
    title: pt.title,
    codename: pt.codename,
    intro: pt.intro,
    finalStory: pt.finalStory,
    isMini: true,
    unlockThreshold: 0.5,
    xpReward: 1000,
    acts: [{
      id: "act-1",
      title: pt.actTitle,
      narrative: pt.narrative,
      setupCode: mission.setupCode,
      objectives: [
        ...mission.checks.map((check, index) => ({ check, label: pt.objectives[index] })),
        {
          label: "Imprime o resultado da amostra",
          check: `__import__('ast').literal_eval(output.strip()) == ${mission.expectedOutput}`,
        },
      ],
      hints: [{ text: pt.hint, cost: 50 }],
    }],
  };
}

export const AURORA_MINIBOSSES = Object.fromEntries(
  Object.entries(MISSIONS).map(([worldId, mission]) => [worldId, createMiniBoss(worldId, mission)])
);

export const AURORA_MINIBOSSES_EN = Object.fromEntries(
  Object.entries(MISSIONS).map(([worldId, { en }]) => [
    AURORA_MINIBOSSES[worldId].id,
    {
      title: en.title,
      codename: en.codename,
      intro: en.intro,
      finalStory: en.finalStory,
      acts: [{
        title: en.actTitle,
        narrative: en.narrative,
        objectives: [...en.objectives, "Prints the sample result"],
        hints: [en.hint],
      }],
    },
  ])
);
