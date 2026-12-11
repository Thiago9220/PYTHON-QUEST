/**
 * Avaliações de proficiência (piloto: Terminal Alpha e Nó de Roteamento).
 *
 * Cada avaliação é um desafio validado pelo harness _qa, com casos ocultos: a
 * nota vem do comportamento, qualquer solução correta passa e não há limite de
 * tentativas. O código fica nos dois idiomas aqui mesmo, fora do pipeline de
 * tradução dos desafios.
 */
import type { Challenge } from "../types";
import type { ProficiencyAssessment } from "./types";

const lines = (...rows: string[]) => rows.join("\n");

const VILA_PT: Challenge = {
  id: "cert-vila-variaveis",
  worldId: "vila-variaveis",
  title: "Certificação de acesso — Terminal Alpha",
  narrative:
    "O Terminal Alpha aceita operadores certificados sem passar pelas calibragens. Mostre que você já domina o básico e siga direto para o registro do portão.",
  description: lines(
    "O leitor do portão grava na variável `leitura` uma linha como '  d-04:insulina:47  ': código do portão, carga e unidades. Imprima quatro linhas:",
    "1. Portão: D-04 (o código em maiúsculas, sem espaços)",
    "2. Carga: insulina (8 letras)",
    "3. Caixas: 3 cheias, 11 soltas (cada caixa leva 12 unidades)",
    "4. Prioridade: True (True a partir de 40 unidades)",
    "O teste troca a leitura por outras linhas no mesmo formato. Depois responda à pergunta da aba Análise.",
  ),
  difficulty: "intermediario",
  setupCode: "leitura = '  d-04:insulina:47  '",
  expectedOutput: lines("Portão: D-04", "Carga: insulina (8 letras)", "Caixas: 3 cheias, 11 soltas", "Prioridade: True"),
  starterCode: "# leitura chega do leitor: código, carga e unidades separados por ':'\n",
  testCode: lines(
    "def _esperado(linha):",
    "    codigo, carga, unidades = linha.strip().split(':')",
    "    unidades = int(unidades)",
    "    return [",
    "        'Portão: ' + codigo.upper(),",
    "        'Carga: %s (%d letras)' % (carga, len(carga)),",
    "        'Caixas: %d cheias, %d soltas' % (unidades // 12, unidades % 12),",
    "        'Prioridade: %s' % (unidades >= 40),",
    "    ]",
    "",
    "_casos = [",
    "    ('  d-04:insulina:47  ', False),",
    "    ('a-11:soro:12', True),",
    "    ('   b-07:vacina:100', True),",
    "    ('c-02:gaze:0   ', True),",
    "    ('D-09:oxigenio:39', True),",
    "    ('e-05:plasma:40', True),",
    "]",
    "for _linha, _oculto in _casos:",
    "    _run = _qa.run_script(code, env={'leitura': _linha})",
    "    _saida = _run.output.strip().splitlines()",
    "    for _i, _chave in enumerate(['gate-code', 'cargo', 'boxes', 'priority']):",
    "        _certo = _esperado(_linha)[_i]",
    "        _obtido = _saida[_i].strip() if _i < len(_saida) else (_run.error or '')",
    "        _qa.check(_chave, _obtido == _certo, observed=_obtido, expected=_certo, hidden=_oculto)",
    "_qa.check_answer('reading', 'a')",
    "_qa.finish()",
  ),
  solution: lines(
    "codigo, carga, unidades = leitura.strip().split(':')",
    "unidades = int(unidades)",
    "print(f'Portão: {codigo.upper()}')",
    "print(f'Carga: {carga} ({len(carga)} letras)')",
    "print(f'Caixas: {unidades // 12} cheias, {unidades % 12} soltas')",
    "print(f'Prioridade: {unidades >= 40}')",
  ),
  hints: [
    { text: "Separe a leitura em partes com split(':') e converta o que for número antes de fazer contas.", cost: 10 },
    { text: "Os espaços estão nas pontas da linha inteira: limpe a linha antes de separar.", cost: 20 },
    { text: "codigo, carga, unidades = leitura.strip().split(':') e depois unidades = int(unidades).", cost: 30 },
  ],
  xpReward: 0,
  concept: "Certificação: variáveis, tipos e strings",
  conceptExplanation:
    "Uma linha de texto vira dados em três passos: limpar as pontas (strip), separar (split) e converter (int). Com os números em mãos, // e % dividem as unidades e uma comparação gera o booleano.",
  successStory: "Certificação aceita. O Terminal Alpha liberou o acesso direto ao registro do portão.",
  successNpc: "AI-7",
  challengeType: "coding",
  brief: {
    learningObjectives: [
      "Separar e converter dados que chegam como texto",
      "Usar //, % e comparações sobre valores convertidos",
      "Prever a saída de um trecho com strings",
    ],
    prerequisites: [],
    questions: [
      {
        id: "reading",
        kind: "choice",
        prompt: "Com porta = '8080', o que print(len(porta[2:] * 2), porta[2:] * 2) mostra?",
        options: [
          { id: "a", label: "4 8080" },
          { id: "b", label: "2 160", feedback: "porta[2:] é o texto '80', não o número 80: o * repete o texto." },
          { id: "c", label: "4 160", feedback: "O texto não vira número. '80' * 2 é '8080'." },
          { id: "d", label: "Um erro: texto não pode ser multiplicado", feedback: "Texto vezes inteiro é válido em Python: repete o texto." },
        ],
      },
    ],
    answerKey: { reading: "a" },
    checks: {
      "gate-code": {
        label: "Linha 1: código do portão em maiúsculas, sem espaços",
        hint: "Limpe as pontas com .strip() antes de separar e use .upper() no código.",
        review: "Métodos de string (strip, upper)",
      },
      cargo: {
        label: "Linha 2: carga e número de letras",
        hint: "len() conta os caracteres do texto da carga.",
        review: "Função len()",
      },
      boxes: {
        label: "Linha 3: caixas cheias e unidades soltas",
        hint: "Converta as unidades com int() antes de usar // e %.",
        review: "Divisão inteira (//) e resto (%)",
      },
      priority: {
        label: "Linha 4: prioridade a partir de 40 unidades",
        hint: "40 unidades já é prioridade: compare com >=.",
        review: "Operadores de comparação",
      },
      reading: {
        label: "Leitura de código",
        hint: "Fatiar um texto devolve outro texto, e * repete esse texto.",
        review: "Fatiamento e repetição de strings",
      },
    },
    consequence: {
      title: "Certificação aceita",
      message: "As calibragens do Terminal Alpha foram dispensadas. As missões que carregam a história continuam abertas.",
    },
    debrief:
      "A ordem dos passos importa: strip() antes de split() tira os espaços das pontas da linha inteira, e int() precisa vir antes de // e %, porque '47' // 12 dá erro. A comparação unidades >= 40 já é um booleano: não precisa de if para imprimir True ou False. Concatenação, format() e f-strings montam as mesmas linhas; f-strings costumam ser as mais legíveis.",
  },
};

const VILA_EN: Challenge = {
  ...VILA_PT,
  title: "Access certification — Terminal Alpha",
  narrative:
    "Terminal Alpha accepts certified operators without the calibration runs. Show that you already know the basics and go straight to the gate log.",
  description: lines(
    "The gate reader stores a line like '  d-04:insulin:47  ' in the variable `reading`: gate code, cargo and units. Print four lines:",
    "1. Gate: D-04 (the code in uppercase, without spaces)",
    "2. Cargo: insulin (7 letters)",
    "3. Boxes: 3 full, 11 loose (each box holds 12 units)",
    "4. Priority: True (True from 40 units up)",
    "The test swaps the reading for other lines in the same format. Then answer the question in the Analysis tab.",
  ),
  setupCode: "reading = '  d-04:insulin:47  '",
  expectedOutput: lines("Gate: D-04", "Cargo: insulin (7 letters)", "Boxes: 3 full, 11 loose", "Priority: True"),
  starterCode: "# reading comes from the gate reader: code, cargo and units separated by ':'\n",
  testCode: lines(
    "def _expected(line):",
    "    code_, cargo, units = line.strip().split(':')",
    "    units = int(units)",
    "    return [",
    "        'Gate: ' + code_.upper(),",
    "        'Cargo: %s (%d letters)' % (cargo, len(cargo)),",
    "        'Boxes: %d full, %d loose' % (units // 12, units % 12),",
    "        'Priority: %s' % (units >= 40),",
    "    ]",
    "",
    "_cases = [",
    "    ('  d-04:insulin:47  ', False),",
    "    ('a-11:saline:12', True),",
    "    ('   b-07:vaccine:100', True),",
    "    ('c-02:gauze:0   ', True),",
    "    ('D-09:oxygen:39', True),",
    "    ('e-05:plasma:40', True),",
    "]",
    "for _line, _hidden in _cases:",
    "    _run = _qa.run_script(code, env={'reading': _line})",
    "    _out = _run.output.strip().splitlines()",
    "    for _i, _key in enumerate(['gate-code', 'cargo', 'boxes', 'priority']):",
    "        _right = _expected(_line)[_i]",
    "        _got = _out[_i].strip() if _i < len(_out) else (_run.error or '')",
    "        _qa.check(_key, _got == _right, observed=_got, expected=_right, hidden=_hidden)",
    "_qa.check_answer('reading', 'a')",
    "_qa.finish()",
  ),
  solution: lines(
    "gate, cargo, units = reading.strip().split(':')",
    "units = int(units)",
    "print(f'Gate: {gate.upper()}')",
    "print(f'Cargo: {cargo} ({len(cargo)} letters)')",
    "print(f'Boxes: {units // 12} full, {units % 12} loose')",
    "print(f'Priority: {units >= 40}')",
  ),
  hints: [
    { text: "Split the reading into parts with split(':') and convert whatever is a number before doing math.", cost: 10 },
    { text: "The spaces are at the ends of the whole line: clean the line before splitting it.", cost: 20 },
    { text: "gate, cargo, units = reading.strip().split(':') and then units = int(units).", cost: 30 },
  ],
  concept: "Certification: variables, types and strings",
  conceptExplanation:
    "A line of text becomes data in three steps: trim the ends (strip), split it (split) and convert it (int). With the numbers in hand, // and % divide the units and a comparison produces the boolean.",
  successStory: "Certification accepted. Terminal Alpha opened direct access to the gate log.",
  brief: {
    learningObjectives: [
      "Split and convert data that arrives as text",
      "Use //, % and comparisons on converted values",
      "Predict the output of a snippet that works with strings",
    ],
    prerequisites: [],
    questions: [
      {
        id: "reading",
        kind: "choice",
        prompt: "With port = '8080', what does print(len(port[2:] * 2), port[2:] * 2) show?",
        options: [
          { id: "a", label: "4 8080" },
          { id: "b", label: "2 160", feedback: "port[2:] is the text '80', not the number 80: * repeats the text." },
          { id: "c", label: "4 160", feedback: "The text doesn't become a number. '80' * 2 is '8080'." },
          { id: "d", label: "An error: text can't be multiplied", feedback: "Text times an integer is valid in Python: it repeats the text." },
        ],
      },
    ],
    answerKey: { reading: "a" },
    checks: {
      "gate-code": {
        label: "Line 1: gate code in uppercase, without spaces",
        hint: "Trim the ends with .strip() before splitting and use .upper() on the code.",
        review: "String methods (strip, upper)",
      },
      cargo: {
        label: "Line 2: cargo and number of letters",
        hint: "len() counts the characters in the cargo text.",
        review: "The len() function",
      },
      boxes: {
        label: "Line 3: full boxes and loose units",
        hint: "Convert the units with int() before using // and %.",
        review: "Floor division (//) and remainder (%)",
      },
      priority: {
        label: "Line 4: priority from 40 units up",
        hint: "40 units is already a priority: compare with >=.",
        review: "Comparison operators",
      },
      reading: {
        label: "Code reading",
        hint: "Slicing a text gives another text, and * repeats that text.",
        review: "String slicing and repetition",
      },
    },
    consequence: {
      title: "Certification accepted",
      message: "Terminal Alpha's calibration runs were waived. The missions that carry the story stay open.",
    },
    debrief:
      "The order of the steps matters: strip() before split() removes the spaces at the ends of the whole line, and int() has to come before // and %, because '47' // 12 raises an error. The comparison units >= 40 is already a boolean: you don't need an if to print True or False. Concatenation, format() and f-strings build the same lines; f-strings are usually the easiest to read.",
  },
};

const VALE_PT: Challenge = {
  id: "cert-vale-condicoes",
  worldId: "vale-condicoes",
  title: "Certificação de acesso — Nó de Roteamento",
  narrative:
    "O Proxy-01 aceita uma regra escrita por você no lugar das calibragens. Se ela decidir certo em todos os casos, você segue direto para o portão D-04.",
  description: lines(
    "Escreva a regra do posto de controle. O leitor entrega cracha (texto), nivel (inteiro), carga (texto) e alerta (booleano); autorizados é a lista de crachás válidos. Imprima:",
    "- LIBERADO se o crachá está em autorizados, não há alerta e o nível é pelo menos 3 ou a carga é 'medica';",
    "- AGUARDE se o crachá está em autorizados, mas a regra acima não libera;",
    "- NEGADO se o crachá não está em autorizados.",
    "O teste roda a sua regra em todas as combinações. Depois responda à pergunta da aba Análise.",
  ),
  difficulty: "intermediario",
  setupCode: lines(
    "autorizados = ['L-0314', 'V-0007', 'B-0021']",
    "cracha = 'L-0314'",
    "nivel = 2",
    "carga = 'medica'",
    "alerta = False",
  ),
  expectedOutput: "LIBERADO",
  starterCode: "# O leitor entrega cracha, nivel, carga e alerta; autorizados lista os crachás válidos\n",
  testCode: lines(
    "_validos = ['L-0314', 'V-0007', 'B-0021']",
    "",
    "def _regra(cracha, nivel, carga, alerta):",
    "    if cracha not in _validos:",
    "        return 'NEGADO'",
    "    if not alerta and (nivel >= 3 or carga == 'medica'):",
    "        return 'LIBERADO'",
    "    return 'AGUARDE'",
    "",
    "def _chave(cracha, nivel, carga, alerta):",
    "    if cracha not in _validos:",
    "        return 'unknown-badge'",
    "    if alerta:",
    "        return 'alert'",
    "    if nivel == 3:",
    "        return 'level-boundary'",
    "    if carga == 'medica':",
    "        return 'medical-cargo'",
    "    return 'level'",
    "",
    "_visiveis = [('L-0314', 2, 'medica', False), ('V-0007', 3, 'geral', False), ('B-0021', 5, 'geral', True), ('X-9999', 9, 'medica', False)]",
    "_todos = [(c, n, g, a) for c in ['L-0314', 'X-9999'] for n in [2, 3, 4] for g in ['medica', 'geral'] for a in [False, True]]",
    "for _caso in _visiveis + _todos:",
    "    _env = dict(zip(['cracha', 'nivel', 'carga', 'alerta'], _caso))",
    "    _env['autorizados'] = list(_validos)",
    "    _run = _qa.run_script(code, env=_env)",
    "    _qa.expect_output(_chave(*_caso), _run, _regra(*_caso), hidden=_caso not in _visiveis)",
    "_qa.check_answer('boundary-bug', 'b')",
    "_qa.finish()",
  ),
  solution: lines(
    "if cracha not in autorizados:",
    "    print('NEGADO')",
    "elif not alerta and (nivel >= 3 or carga == 'medica'):",
    "    print('LIBERADO')",
    "else:",
    "    print('AGUARDE')",
  ),
  hints: [
    { text: "Comece pelo caso que encerra a conversa: crachá fora da lista.", cost: 10 },
    { text: "A liberação tem três partes. O or precisa de parênteses para o alerta valer nos dois casos.", cost: 20 },
    { text: "elif not alerta and (nivel >= 3 or carga == 'medica'): print('LIBERADO')", cost: 30 },
  ],
  xpReward: 0,
  concept: "Certificação: condições e regras de acesso",
  conceptExplanation:
    "Uma regra de acesso combina pertencimento (in), negação (not), comparação com limite (>=) e escolhas (or), e a ordem dos if/elif decide qual resposta sai primeiro.",
  successStory: "Regra aceita. O Proxy-01 liberou o acesso direto ao portão D-04.",
  successNpc: "Proxy-01, Validador de Pacotes",
  challengeType: "coding",
  brief: {
    learningObjectives: [
      "Combinar in, not, and e or numa regra de acesso",
      "Tratar o valor exato do limite",
      "Encontrar um defeito de limite lendo o código",
    ],
    prerequisites: [],
    questions: [
      {
        id: "boundary-bug",
        kind: "choice",
        prompt: "Um colega escreveu nivel > 3 or carga == 'medica' na parte do nível. Qual crachá autorizado, sem alerta, ele barra por engano?",
        options: [
          { id: "a", label: "Nível 4 com carga geral", feedback: "4 > 3 é True: esse continua passando." },
          { id: "b", label: "Nível 3 com carga geral" },
          { id: "c", label: "Nível 2 com carga médica", feedback: "A carga médica libera mesmo com nível 2." },
          { id: "d", label: "Nível 9 com alerta", feedback: "Com alerta, barrar é o comportamento certo." },
        ],
      },
    ],
    answerKey: { "boundary-bug": "b" },
    checks: {
      "unknown-badge": {
        label: "Crachá fora da lista é negado",
        hint: "Teste cracha not in autorizados antes das outras regras.",
        review: "Operadores in e not in",
      },
      alert: {
        label: "Alerta segura a passagem",
        hint: "Com alerta, crachá válido recebe AGUARDE, mesmo com nível alto.",
        review: "Operadores not e and",
      },
      "level-boundary": {
        label: "Nível 3 já libera",
        hint: "Nível pelo menos 3 é >= 3.",
        review: "Operadores de comparação",
      },
      "medical-cargo": {
        label: "Carga médica libera com nível baixo",
        hint: "Agrupe com parênteses: (nivel >= 3 or carga == 'medica').",
        review: "Precedência de and e or",
      },
      level: {
        label: "Com carga geral, o nível decide",
        hint: "Sem carga médica, só o nível libera.",
        review: "if, elif e else",
      },
      "boundary-bug": {
        label: "Depuração: o defeito do limite",
        hint: "Teste o valor exatamente no limite.",
        review: "Limites em comparações",
      },
    },
    consequence: {
      title: "Regra aceita",
      message: "As calibragens do Nó de Roteamento foram dispensadas. As missões com o Proxy-01 e a cancela do D-04 continuam abertas.",
    },
    debrief:
      "Tratar primeiro o caso que encerra a decisão (crachá desconhecido) deixa o resto da regra mais simples. Sem parênteses, not alerta and nivel >= 3 or carga == 'medica' libera carga médica mesmo com alerta, porque and é avaliado antes de or. Em regras com limite, teste o valor de baixo, o do limite e o de cima: é ali que > e >= se diferenciam.",
  },
};

const VALE_EN: Challenge = {
  ...VALE_PT,
  title: "Access certification — Routing Node",
  narrative:
    "Proxy-01 accepts a rule written by you in place of the calibration runs. If it decides every case correctly, you go straight to gate D-04.",
  description: lines(
    "Write the checkpoint rule. The reader provides badge (text), level (integer), cargo (text) and alert (boolean); authorized is the list of valid badges. Print:",
    "- UNLOCKED if the badge is in authorized, there is no alert and the level is at least 3 or the cargo is 'medical';",
    "- HOLD if the badge is in authorized but the rule above doesn't let it through;",
    "- DENIED if the badge is not in authorized.",
    "The test runs your rule on every combination. Then answer the question in the Analysis tab.",
  ),
  setupCode: lines(
    "authorized = ['L-0314', 'V-0007', 'B-0021']",
    "badge = 'L-0314'",
    "level = 2",
    "cargo = 'medical'",
    "alert = False",
  ),
  expectedOutput: "UNLOCKED",
  starterCode: "# The reader provides badge, level, cargo and alert; authorized lists the valid badges\n",
  testCode: lines(
    "_valid = ['L-0314', 'V-0007', 'B-0021']",
    "",
    "def _rule(badge, level, cargo, alert):",
    "    if badge not in _valid:",
    "        return 'DENIED'",
    "    if not alert and (level >= 3 or cargo == 'medical'):",
    "        return 'UNLOCKED'",
    "    return 'HOLD'",
    "",
    "def _key(badge, level, cargo, alert):",
    "    if badge not in _valid:",
    "        return 'unknown-badge'",
    "    if alert:",
    "        return 'alert'",
    "    if level == 3:",
    "        return 'level-boundary'",
    "    if cargo == 'medical':",
    "        return 'medical-cargo'",
    "    return 'level'",
    "",
    "_visible = [('L-0314', 2, 'medical', False), ('V-0007', 3, 'general', False), ('B-0021', 5, 'general', True), ('X-9999', 9, 'medical', False)]",
    "_all = [(b, n, g, a) for b in ['L-0314', 'X-9999'] for n in [2, 3, 4] for g in ['medical', 'general'] for a in [False, True]]",
    "for _case in _visible + _all:",
    "    _env = dict(zip(['badge', 'level', 'cargo', 'alert'], _case))",
    "    _env['authorized'] = list(_valid)",
    "    _run = _qa.run_script(code, env=_env)",
    "    _qa.expect_output(_key(*_case), _run, _rule(*_case), hidden=_case not in _visible)",
    "_qa.check_answer('boundary-bug', 'b')",
    "_qa.finish()",
  ),
  solution: lines(
    "if badge not in authorized:",
    "    print('DENIED')",
    "elif not alert and (level >= 3 or cargo == 'medical'):",
    "    print('UNLOCKED')",
    "else:",
    "    print('HOLD')",
  ),
  hints: [
    { text: "Start with the case that ends the conversation: a badge that isn't on the list.", cost: 10 },
    { text: "Letting someone through has three parts. The or needs parentheses so the alert applies to both cases.", cost: 20 },
    { text: "elif not alert and (level >= 3 or cargo == 'medical'): print('UNLOCKED')", cost: 30 },
  ],
  concept: "Certification: conditions and access rules",
  conceptExplanation:
    "An access rule combines membership (in), negation (not), a comparison with a limit (>=) and alternatives (or), and the order of the if/elif branches decides which answer comes out first.",
  successStory: "Rule accepted. Proxy-01 opened direct access to gate D-04.",
  brief: {
    learningObjectives: [
      "Combine in, not, and and or in an access rule",
      "Handle the exact boundary value",
      "Find a boundary bug by reading the code",
    ],
    prerequisites: [],
    questions: [
      {
        id: "boundary-bug",
        kind: "choice",
        prompt: "A colleague wrote level > 3 or cargo == 'medical' for the level part. Which authorized badge, with no alert, does it block by mistake?",
        options: [
          { id: "a", label: "Level 4 with general cargo", feedback: "4 > 3 is True: that one still gets through." },
          { id: "b", label: "Level 3 with general cargo" },
          { id: "c", label: "Level 2 with medical cargo", feedback: "Medical cargo gets through even at level 2." },
          { id: "d", label: "Level 9 with an alert", feedback: "With an alert, blocking is the right behavior." },
        ],
      },
    ],
    answerKey: { "boundary-bug": "b" },
    checks: {
      "unknown-badge": {
        label: "A badge that isn't on the list is denied",
        hint: "Test badge not in authorized before the other rules.",
        review: "The in and not in operators",
      },
      alert: {
        label: "An alert holds the badge",
        hint: "With an alert, a valid badge gets HOLD, even with a high level.",
        review: "The not and and operators",
      },
      "level-boundary": {
        label: "Level 3 already gets through",
        hint: "Level at least 3 means >= 3.",
        review: "Comparison operators",
      },
      "medical-cargo": {
        label: "Medical cargo gets through at a low level",
        hint: "Group it with parentheses: (level >= 3 or cargo == 'medical').",
        review: "Precedence of and and or",
      },
      level: {
        label: "With general cargo, the level decides",
        hint: "Without medical cargo, only the level lets the badge through.",
        review: "if, elif and else",
      },
      "boundary-bug": {
        label: "Debugging: the boundary bug",
        hint: "Test the value exactly at the boundary.",
        review: "Boundaries in comparisons",
      },
    },
    consequence: {
      title: "Rule accepted",
      message: "The Routing Node's calibration runs were waived. The missions with Proxy-01 and the D-04 barrier stay open.",
    },
    debrief:
      "Handling the case that ends the decision first (an unknown badge) keeps the rest of the rule simpler. Without parentheses, not alert and level >= 3 or cargo == 'medical' lets medical cargo through even with an alert, because and is evaluated before or. In rules with a limit, test the value below, at and above the limit: that's where > and >= differ.",
  },
};

export const ASSESSMENTS: ProficiencyAssessment[] = [
  {
    id: VILA_PT.id,
    worldId: "vila-variaveis",
    skills: ["python-basics", "strings"],
    competencies: [
      { pt: "Variáveis e tipos de dados", en: "Variables and data types" },
      { pt: "Strings e seus métodos", en: "Strings and their methods" },
      { pt: "Operações aritméticas", en: "Arithmetic operations" },
      { pt: "Leitura de código", en: "Code reading" },
      { pt: "Resolução de problemas", en: "Problem solving" },
    ],
    waives: ["py-03", "py-05", "py-07", "py-08", "py-12", "py-15", "py-19", "py-20", "py-24"],
    summary: {
      pt: "Nas calibragens dispensadas, o Terminal Alpha voltou a fazer contas, converter leituras e limpar o texto que chega do leitor das Docas. Foi assim que ele passou a ler os registros do portão sem erros. A chamada para as Docas, a placa do D-04, o crachá de Lia e o protocolo final continuam com você.",
      en: "In the waived calibration runs, Terminal Alpha learned to do math again, convert readings and clean up the text coming from the Docks reader. That's how it started reading the gate logs without errors. The call to the Docks, the D-04 plate, Lia's badge and the final protocol are still yours to play.",
    },
    challenge: { pt: VILA_PT, en: VILA_EN },
  },
  {
    id: VALE_PT.id,
    worldId: "vale-condicoes",
    skills: ["conditionals"],
    competencies: [
      { pt: "if, elif e else", en: "if, elif and else" },
      { pt: "Operadores lógicos and, or e not", en: "Logical operators and, or and not" },
      { pt: "Comparações e limites", en: "Comparisons and boundaries" },
      { pt: "Pertencimento com in", en: "Membership with in" },
      { pt: "Depuração de regras", en: "Debugging rules" },
    ],
    waives: ["py-cond-01", "py-cond-02", "py-cond-03", "py-cond-04", "py-cond-05", "py-cond-06", "py-cond-07", "py-cond-12"],
    summary: {
      pt: "Nas calibragens dispensadas, o Proxy-01 testou as regras do Nó uma a uma: firewall, energia, camadas de acesso, duplo fator, redundância e faixas de portas. Nenhuma delas explicava por que a cancela do D-04 barrava a Lia. A lista branca do Proxy-01 e a cancela do D-04 continuam com você.",
      en: "In the waived calibration runs, Proxy-01 tested the Node's rules one by one: firewall, power, access layers, two-factor checks, redundancy and port ranges. None of them explained why the D-04 barrier kept blocking Lia. Proxy-01's allowlist and the D-04 barrier are still yours to play.",
    },
    challenge: { pt: VALE_PT, en: VALE_EN },
  },
];

const ASSESSMENT_BY_ID = new Map(ASSESSMENTS.map((assessment) => [assessment.id, assessment]));

export function getAssessment(id: string): ProficiencyAssessment | undefined {
  return ASSESSMENT_BY_ID.get(id);
}

export function getSectorAssessment(worldId: string): ProficiencyAssessment | undefined {
  return ASSESSMENTS.find((assessment) => assessment.worldId === worldId);
}
