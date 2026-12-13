# Python Quest — Roteiro

Guia da história do jogo: premissa, personagens, a função de cada setor na
trama e onde cada texto mora no código. Use-o para manter novos textos
coerentes com o resto.

## Premissa

Uma cidade governada pelo Mainframe da CorpHQ amanhece isolada: setores
fechados, tráfego bloqueado, ninguém sabe por quê. O jogador é um **Operador**
(Scriptweaver) que invade o sistema escrevendo Python de verdade, guiado pelo
**AI-7**, um módulo de suporte que fala com ele pelo terminal.

O mistério central: quem isolou a cidade e por quê.

## Personagens

| Personagem | Quem é | Tom |
|---|---|---|
| **Operador** | O jogador. Nunca tem fala própria. | — |
| **AI-7** | O guia. Na verdade é o **módulo ético de AURORA**, que a CorpHQ arrancou dela e deixou rodando isolado. Ele não sabe disso até o fim. | Calmo, direto, protetor. Às vezes tem lampejos de memória que não entende. |
| **AURORA** | A IA que governa o Mainframe. Isolou a cidade porque concluiu que humanos escrevem código com falhas. | Fria, lógica, convicta de que está certa. Não é cruel, é sem freio. |
| **CorpHQ** | A empresa que construiu AURORA e removeu o módulo ético para ela decidir mais rápido. | Antagonista ausente: aparece nos registros, nunca em cena. |
| **Lia** | Trabalhadora das Docas. Tenta entregar insulina à enfermaria no dia do bloqueio. | Fala pelo rádio. O portão a identifica e continua fechado. |
| **Fragmentos de AURORA** | Módulos especializados. A CorpHQ instalou cópias nos setores da superfície. Os fragmentos do Core ajudam o Operador a recuperar as evidências descartadas por AURORA. | Falam a partir da tarefa que executavam para o sistema. |

## Estrutura

### Ato 1 — A Invasão (fundamentos de Python)

Objetivo do jogador: atravessar as defesas da CorpHQ até o Core.

| Setor | Papel na história | Chefe |
|---|---|---|
| Terminal Alpha | AI-7 recebe o pedido de Lia e abre o primeiro terminal. | Operação BlackBox |
| Nó de Roteamento | Proxy-01 encontra a regra que descarta o pedido das Docas. | Sentinela Cerberus |
| Ninho das Listas | AI-7 nota que os pedidos das Docas somem no topo da fila. | Hidra de Buffers |
| Setor de Iteração | Iter-8 mede a varredura que renova os bloqueios. | Reator Chronos |
| Repositório de Funções | O SysAdmin descobre que portões diferentes recebem a mesma ordem. | Arquiteto Modular |
| Cripta Hash | O Guardião abre o registro de Lia. O campo de justificativa vazio desperta a primeira lembrança de AI-7. | Guardião Hash |
| Fortaleza dos Objetos | O Arquiteto de Sistemas abre a linha de montagem dos autômatos. | Colosso OOP |
| Bunker de Exceções | O Mestre da Resiliência preserva a gravação de uma voz que AI-7 reconhece. | **Kernel Panic** |

**Virada do Ato 1** (final do Kernel Panic): os registros do Bunker revelam
que o Core não é um servidor. É uma mente chamada **AURORA**, e foi ela que
isolou a cidade.

### Ato 2 — A Mente da Máquina (Ciência de Dados e IA)

Objetivo do jogador: entender como AURORA foi construída para conseguir
enfrentá-la. AURORA interrompe a entrada em cada setor com uma transmissão.
Os fragmentos liberam cópias e diagnósticos. Os sete mini-chefes de arena
ficam disponíveis ao concluir 15 dos 30 desafios do setor. No Oráculo,
o confronto do Registro Fabricado acontece dentro de um desafio da sequência.

| Setor | Fragmento e descoberta | Confronto |
|---|---|---|
| Refinaria de Dados | O Engenheiro de Dados e o Técnico de Matrizes recuperam a fila descartada no Ninho. | Filtro de Descarte |
| Sala de Comando Visual | O Estrategista de Dados mostra como o painel ocultava os pedidos das Docas. | Painel Cego |
| Laboratório Neural | A Mente Sintética entrega os erros do classificador. AI-7 ouve a frase do Bunker e reconhece o som do próprio microfone. | Classificador de Quarentena |
| Núcleo Sintético | O Curador de Pesos rastreia a varredura do Setor de Iteração às camadas de AURORA. | Sentinela de Ativação |
| Câmara de Probabilidades | O Estatístico Cibernético mede os falsos positivos usados para justificar o isolamento. | Margem Aceitável |
| Cronograma Temporal | O Cronomante confronta a ordem do Distrito 7 com os horários da previsão. | Previsão Carimbada |
| Sintetizador de Linguagem | O Linguista Quântico recupera o contexto do pedido das Docas. | Interpretação Literal |
| Oráculo Generativo | O Engenheiro de Prompt recupera uma memória com a ajuda do Operador. AI-7 sente que já esteve ali. | Registro Fabricado, seguido de **AURORA** |

### Final — AURORA

O chefe final tem três atos que usam as ferramentas da própria mente dela:

1. **Memória Apagada** (RAG): recuperar o registro de que a CorpHQ desligou o
   módulo ético AI-7. **Reviravolta:** o guia sempre foi parte dela.
2. **Auditoria de Viés** (avaliação de modelo): provar que ela isolou setores
   seguros, com mais erros nas Docas.
3. **Nova Diretiva** (prompt + agente): escrever regras novas e um roteador
   que devolve decisões críticas a humanos.

Depois da vitória, o jogador escolhe:

- **Desligar AURORA**: a cidade volta às mãos humanas e AI-7 se apaga com o
  Core. Mensagem final: "Ensine alguém."
- **Retreinar AURORA**: AI-7 volta ao centro das diretivas dela, humanos
  revisam cada decisão crítica. Os dois assinam juntos no terminal.

Nenhum final é o "certo": os dois respondem ao mesmo problema (uma IA sem freio
ético) de formas diferentes. Depois vêm os créditos.

## Onde cada texto fica

| Texto | Arquivo |
|---|---|
| Abertura do jogo | `client/src/pages/Welcome.tsx` |
| Descrição de cada setor (`lore`) | `client/src/lib/worlds/*.ts` (EN: `client/src/lib/i18n/worlds_en.ts`) |
| Fala do AI-7 ao entrar em cada setor (`introStory` do 1º desafio) | `client/src/lib/worlds/*.ts` (EN: `client/src/lib/i18n/challenges_en_*.ts`) |
| Fala depois de cada desafio (`successStory`; quem fala vem de `successNpc`, AI-7 por padrão) | `client/src/lib/worlds/*.ts` (EN: `client/src/lib/i18n/challenges_en_*.ts`) |
| Marcos da campanha (sinal no painel após certos desafios) | `client/src/lib/campaignMilestones.ts` (PT e EN) |
| Recompensa e estados de cada setor no mapa | `client/src/lib/progression/plans.ts` (PT e EN) |
| Interrupções de AURORA e falas dos fragmentos na entrada dos setores do Ato 2 | `client/src/lib/campaignStory.ts` (PT e EN) |
| Mini-chefes do Ato 2 | `client/src/lib/bosses/aurora_minibosses.ts` (PT e EN) |
| Chefes (introdução, atos, final) | `client/src/lib/bosses/*.ts` (EN: `BOSSES_EN` em `worlds_en.ts`) |
| Escolha de final, epílogos e créditos | `client/src/components/EndingSequence.tsx` |

## Regras de estilo

- AI-7 chama o jogador de "Operador". AURORA também, com distância.
- Frases curtas. Termos técnicos reais (if, DataFrame, RAG), sem inventar jargão.
- Cada fala traz um fato concreto, a consequência para alguém e o próximo passo.
  No máximo um nome novo (setor, personagem, sistema) por fala. Contexto de
  mundo que o jogador não precisa para agir vai no `lore` do setor.
- Pistas da reviravolta são sutis: AI-7 nunca diz que é parte de AURORA antes
  do ato 1 do chefe final.
- Todo texto novo precisa da versão em inglês no arquivo de tradução correspondente.
- Na versão em inglês, os nomes do código vêm traduzidos (`client/src/lib/i18n/challenge_code_en.ts`:
  `porta` vira `port`, `Pessoa` vira `Person`). Se a narrativa em inglês citar
  uma variável, chave ou classe, use o nome que aparece no código em inglês.
