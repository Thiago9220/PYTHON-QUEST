# Modalidades de desafio

Além de "escreva o código", o jogo tem desafios que imitam o trabalho real com
Python: depurar, ler logs, investigar falhas, analisar dados, refatorar, ler
código, escrever testes e otimizar. Este guia explica como funcionam e como
escrever um novo.

## Modalidades

| `challengeType` | O jogador... | Piloto |
| --- | --- | --- |
| `debugging` | corrige um código com defeito sem mudar a saída esperada | `py-cond-13` (Nó de Roteamento) |
| `troubleshooting` | lê evidências, escolhe a hipótese, classifica sintoma/causa/consequência e corrige | `li-06` (Ninho das Listas) |
| `code-reading` | prevê o comportamento de um código somente leitura | `py-loop-19` (Setor de Iteração) |
| `refactoring` | reorganiza o código mantendo o comportamento | `py-func-06` (Repositório de Funções) |
| `performance` | reescreve uma função lenta dentro de um orçamento de operações | `py-dict-20` (Cripta Hash) |
| `testing` | escreve funções `test_` que pegam versões defeituosas | `py-oop-06` (Fortaleza dos Objetos) |
| `log-analysis` | analisa um log com traceback e eventos fora de ordem | `py-exc-20` (Bunker de Exceções) |
| `data-analysis` | limpa, agrega e cruza tabelas CSV com pandas | `ds-pandas-22` (Refinaria de Dados) |

Sem `challengeType`, o desafio é `coding` e nada muda. O comportamento da
interface de cada modalidade (editor somente leitura, saída escondida até a
resposta certa, aba Comparar, texto do botão) está em
[`client/src/lib/modalities/registry.ts`](../client/src/lib/modalities/registry.ts).

Os pilotos transformaram desafios existentes no lugar: mesmo `id`, mesmo
`xpReward` e mesma posição. O progresso salvo não muda. Os setores abrem por
marcos narrativos, não por XP (ver [`progressao.md`](progressao.md)).

## Estrutura de um desafio

Os campos de sempre continuam valendo. O que cada um representa nas modalidades:

| Conceito | Campo |
| --- | --- |
| setor | `worldId` |
| contexto narrativo | `narrative` |
| objetivo técnico | `description` |
| dados de entrada, logs e CSV | `setupCode` (arquivos com `_qa.write_file`) |
| código inicial | `starterCode` (o código com defeito, o snippet a ler, a função lenta...) |
| solução de referência | `solution` |
| testes visíveis e ocultos | `testCode` com o harness `_qa` |
| dicas progressivas | `hints`: 1 conceitual, 2 onde olhar, 3 específica |
| explicação do conceito | `concept`, `conceptExplanation` |
| feedback de sucesso | `successStory`, `successNpc` |
| pré-requisitos, objetivos, evidências, perguntas, gabarito, feedback por verificação, consequência e explicação técnica | `brief` |

`brief` ([`types.ts`](../client/src/lib/types.ts)):

- `learningObjectives`, `prerequisites` (ids de desafios anteriores).
- `evidence`: `report` (relato de personagem), `runs` (histórico com esperado x
  obtido), `logs` e `table` (apontam para um arquivo do setup), `source` (mostra
  o setupCode sem as linhas de harness).
- `questions` (aba Análise): `choice` com `options` (cada alternativa errada tem
  `feedback`) ou `text`. Perguntas com o mesmo `group` aparecem juntas.
- `answerKey`: respostas certas. Usado no Modo Estudo e nos testes; os ids são
  iguais nos dois idiomas.
- `checks`: texto de cada verificação do `testCode`, pela chave: `label`, `hint`
  (o que observar quando falha) e `review` (conceito a revisar).
- `consequence`: título e mensagem mostrados quando o desafio é resolvido.
- `debrief`: explicação técnica liberada depois da conclusão (aba Explicação).

O texto em inglês do `brief` fica no arquivo `challenges_en_*.ts` do desafio,
com a mesma forma. Um teste confere a paridade.

## O harness `_qa`

O `testCode` roda depois do código do jogador, com `code` (sem comentários),
`output`, `starter_code` e o objeto `_qa`
([`qaHarness.ts`](../client/src/lib/python/qaHarness.ts)). Cada verificação tem
uma chave em inglês, que também é a chave em `brief.checks`. Termine sempre com
`_qa.finish()`.

| Chamada | Uso |
| --- | --- |
| `_qa.run_script(code, env, inputs)` | roda o código do jogador de novo com outras variáveis/entradas; devolve `.output`, `.error`, `.namespace` |
| `_qa.expect_output(key, run, esperado, hidden=False)` | compara a saída de um `run_script` |
| `_qa.case(key, valor_ou_lambda, esperado, hidden=False, same=None)` | compara um valor ou o retorno de uma função |
| `_qa.check(key, condição, observed=None, expected=None)` | verificação livre |
| `_qa.check_answer(key, certa)` | confere uma resposta da aba Análise; a certa nunca sai do Python |
| `_qa.functions(code)`, `called_names`, `assigned_names`, `duplicated_blocks` | estrutura do código (AST) |
| `_qa.mutation_suite(globals(), 'Classe', lambda: Correta, [(key, lambda: Mutante), ...])` | os testes do jogador precisam passar na versão certa e falhar em cada mutante |
| `_qa.write_file(nome, texto)`, `_qa.keep(nome, valor)` / `_qa.kept_value(nome)` | no `setupCode`: cria arquivos de evidência; guarda a versão original de uma classe antes que o jogador a substitua |
| `_qa.measure(fn, _qa.tracked(dados), limit)` + `_qa.metric(key, ops, orçamento, baseline)` | conta comparações, hashes e linhas executadas |

A mesma chave usada várias vezes (ex.: um caso por linha de uma tabela) só passa
se todas passarem. Casos `hidden=True` mostram só se passaram. Cada execução de
código do jogador tem limite de 200 mil passos: um laço infinito vira a falha
"provável loop infinito" em vez de travar o jogo.

O relatório volta para a interface: o painel de verificações mostra esperado x
obtido dos casos visíveis, a dica e o conceito de cada falha, as métricas e os
testes do jogador.

## Isolamento

O código do jogador roda no Pyodide, dentro de um Web Worker:

- tempo máximo de 6 s por execução (o worker é reiniciado) e limite de passos nos
  casos do harness;
- sem rede nem acesso ao navegador: `js`, `pyodide`, `pyodide_http` e `micropip`
  não podem ser importados pelo código do jogador;
- sistema de arquivos virtual: cada execução começa numa pasta limpa, com só os
  arquivos que o setup escreveu;
- saída mostrada limitada a 100 mil caracteres.

É um isolamento de melhor esforço, dentro do mesmo interpretador: protege o jogo
de erros e de código acidentalmente perigoso, não de alguém decidido a burlar a
própria verificação. A memória é limitada pela do WebAssembly, não por missão.

## Tradução

1. Escreva o desafio em português no arquivo do mundo.
2. Escreva o texto em inglês (incluindo `brief`) no `challenges_en_*.ts`.
3. Adicione os comentários novos do `starterCode` em `starter_comments_en.ts`.
4. Mapeie os identificadores e textos do código em
   `scripts/code-i18n/names_en.json` (`overrides` do desafio) e
   `literals_en.json`.
5. Rode o pipeline de [`scripts/code-i18n`](../scripts/code-i18n/README.md). Os
   casos de validação recebem o gabarito e o código inicial, como o jogo.

## Checklist de um desafio novo

- Transforme um desafio existente quando possível (mesmo id e XP).
- O `starterCode` falha exatamente no defeito que o desafio ensina e passa no
  comportamento que não pode quebrar.
- Casos ocultos cobrem limites, entradas inválidas e variações; soluções
  diferentes da referência passam.
- Três dicas progressivas; nenhuma alternativa errada sem `feedback`.
- Inclua o desafio em `STARTER_FAILS` de
  [`modalities-validation.test.ts`](../tests/challenges/modalities-validation.test.ts)
  e tentativas certas e erradas em `attempts.json`.
- Níveis: `iniciante` (Iniciante, instruções explícitas), `intermediario`,
  `avancado` e `epico` (Especialista, menos instruções).
