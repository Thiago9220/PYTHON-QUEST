# Progressão narrativa

Os setores abrem por acontecimentos da história, não por XP. Este documento
descreve as regras, onde elas ficam no código e como estender o sistema.

As regras moram em [`client/src/lib/progression/`](../client/src/lib/progression/).
As telas só consultam esse módulo: nenhuma página decide sozinha o que está
aberto.

| Arquivo | Conteúdo |
| --- | --- |
| `types.ts` | Tipos do domínio: `MissionType`, `MissionStatus`, `SectorStatus`, `UnlockCondition`, `NarrativeMilestone`, `NarrativeReward`, `SkillProgress`, `ProficiencyAssessment`, `ProgressionState` |
| `plans.ts` | Plano de cada setor: condição de abertura, texto do requisito, textos de estado, marco narrativo, recompensa e classificação das missões |
| `rules.ts` | Regras puras: setor aberto, estado do setor, estado da missão, próxima missão, chefe aberto, recompensas recuperadas |
| `assessments.ts` | Avaliações de proficiência (desafio, competências, missões dispensadas, resumo da história pulada) |
| `skills.ts` | Domínio de habilidades calculado por evidência |
| `migration.ts` | Migração dos saves da época do XP, leitura e junção da progressão salva |
| `preferences.ts` | Modo de campanha e opção de mostrar XP (localStorage, espelhado no save da Steam) |
| `strings.ts` | Textos novos da interface em português e inglês |

## Regras

### Setores

- O primeiro setor de cada trilha abre desde o início: Terminal Alpha (Ato 1)
  e Refinaria de Dados (Ato 2).
- Os outros setores abrem pelo **marco narrativo** do setor anterior da mesma
  trilha. O marco é atingido quando todas as missões principais do setor estão
  resolvidas ou dispensadas por uma avaliação.
- Um setor em que o jogador já resolveu algum desafio nunca volta a fechar.
- Setores que o XP já tinha aberto num save antigo continuam abertos (ver
  Migração).
- Na **Exploração livre** e no modo dev, tudo fica aberto.

Estados do setor: `locked` (bloqueado), `available` (aberto, sem progresso),
`in-progress` e `restored` (marco atingido). Cada estado tem um texto próprio
no plano, como "Terminal operacional" ou "Comunicação indisponível". Um card
bloqueado sempre mostra o requisito narrativo, por exemplo "Conclua a
investigação do portão D-04.".

### Missões

Toda missão é `main` (principal), `side` (secundária) ou `practice` (prática).

- As principais seguem a ordem do setor: cada uma pede a principal anterior.
- Secundárias e de prática abrem junto com a principal que vem antes delas na
  lista e nunca são exigidas para o marco.
- Em setor ainda não classificado (sem `missions` no plano), todo desafio é
  principal. Assim o setor se comporta como antes: o marco pede o setor
  inteiro.

Estados da missão: `locked`, `available`, `completed` e `waived` (dispensada
por avaliação).

### Chefes

Em setor classificado, o chefe abre no marco. Nos outros, continua valendo o
limiar de desafios resolvidos do próprio chefe (`unlockThreshold`).

### Modos de campanha

Os três modos usam as mesmas regras; só a apresentação muda.

| Modo | Efeito |
| --- | --- |
| História | A lista do setor mostra as missões principais; as opcionais ficam recolhidas |
| Aprendizado (padrão) | Mostra todas as missões com o tipo de cada uma |
| Exploração livre | Abre todos os setores e missões |

### XP

O XP continua sendo somado e salvo, mas não abre nem fecha nada.

- Dicas e erros não tiram XP. Só a resposta revelada no Modo Estudo não pontua.
- A opção "Mostrar nível e XP na campanha" esconde o nível e o XP no mapa, na
  lista e no perfil.

## Avaliações de proficiência

São opcionais, por setor, sem limite de tentativas.

- A avaliação é um desafio comum, validado pelo harness `_qa` com casos
  ocultos. Qualquer solução correta passa; saída fixa reprova.
- Aprovar dispensa uma lista de missões principais introdutórias. Missões
  dispensadas **não** ficam marcadas como resolvidas: não contam XP, conquistas
  nem a contagem de desafios, e continuam jogáveis.
- Ao aprovar, o jogador lê um resumo do que aconteceu nas missões puladas. As
  missões que carregam eventos essenciais da história nunca são dispensadas.

Pilotos: `cert-vila-variaveis` (Terminal Alpha) e `cert-vale-condicoes` (Nó de
Roteamento).

### Como adicionar uma avaliação

1. Classifique o setor em `plans.ts` (`missions`) e aponte `assessmentId`.
2. Crie o desafio em `assessments.ts` nos dois idiomas, com `brief.checks` para
   cada chave do `testCode` e `answerKey` para as perguntas.
3. Em `waives`, liste só missões principais do setor que não carregam eventos
   essenciais da história, e escreva o `summary` dessas missões.
4. Acrescente em `tests/challenges/proficiency.test.ts` uma solução
   alternativa e os defeitos que a avaliação precisa pegar.

## Recompensas narrativas

Cada marco entrega um arquivo recuperado (transmissão ou documento) com fala de
um personagem. Ele aparece ao concluir a rota principal e fica na seção
"Arquivos recuperados" do perfil. Não há moeda nem item consumível.

## Domínio de habilidades

Doze habilidades, cada uma em um destes níveis:

- **Não explorado**: nenhum desafio resolvido.
- **Em aprendizado**: pelo menos um.
- **Praticado**: três ou mais, em pelo menos dois níveis de dificuldade.
- **Domínio demonstrado**: avaliação aprovada, chefe do setor vencido, ou
  praticado com dois desafios avançados resolvidos.

O domínio só informa. Nenhuma regra de desbloqueio olha para ele.

## Conquistas

Novas conquistas, todas ligadas a fatos da campanha ou a competências:

| Id | Condição |
| --- | --- |
| `first_transmission` | Marco do Terminal Alpha |
| `bug_hunter` | Missões de dois tipos entre depuração, diagnóstico e análise de logs |
| `root_cause` | Uma missão de diagnóstico (`troubleshooting`) |
| `clean_code` | Uma missão de refatoração |
| `data_detective` | Uma missão de análise de dados |
| `system_restorer` | Todos os marcos do Ato 1 |
| `scriptweaver` | Todos os marcos da campanha |

As conquistas de XP (`xp_*`) e de dias seguidos (`streak_*`) estão
aposentadas (`retired: true`): ninguém as ganha mais, quem já tem fica com elas
e com o título, e elas só aparecem na lista e na contagem para quem as tem.

Os ícones das conquistas novas são provisórios (reaproveitados).

## Persistência e migração

`GameState.progression` guarda:

```json
{ "version": 1, "legacySectors": ["vale-condicoes"], "assessments": { "cert-vila-variaveis": { "passedAt": 1765400000000 } } }
```

- **Steam e convidado**: vai junto no snapshot do estado.
- **Web logada**: vai na coluna `profiles.progression`
  ([`supabase/add_progression.sql`](../supabase/add_progression.sql)) e no cache
  local. Ao carregar, as duas fontes são juntadas com `mergeProgression`:
  setores e aprovações de qualquer fonte continuam valendo.

A migração (`migrateProgression`) roda em todo `LOAD_STATE`:

- é idempotente: um save na versão atual volta igual;
- põe em `legacySectors` os setores que o XP do save já tinha aberto, pela
  tabela congelada `LEGACY_UNLOCK_XP`, e os setores com algum desafio
  resolvido;
- não mexe em desafios, chefes, conquistas nem no XP.

## Testes

- [`tests/lib/progression.test.ts`](../tests/lib/progression.test.ts):
  - planos e grafo de desbloqueio sem ciclos;
  - desbloqueio sem XP e missões opcionais independentes;
  - avaliações, migração e junção de saves;
  - recompensas e conquistas;
  - simulação sem softlock;
  - três perfis de jogador e habilidades.
- [`tests/challenges/proficiency.test.ts`](../tests/challenges/proficiency.test.ts):
  as avaliações no Pyodide real, nos dois idiomas.

## Pendências

- Classificar os outros 14 setores (hoje todo desafio deles é principal) e
  criar as avaliações deles.
- Arte própria para as conquistas novas e cadastro delas no Steamworks.
- Retirar ou esconder as conquistas de XP e de sequência no Steamworks antes do
  lançamento.
