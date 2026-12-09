import { WORLDS } from "@/lib/challenges";

/** Seção em que a conquista aparece na tela de conquistas. */
export type AchievementGroup = "campaign" | "practice" | "xp";

export type Achievement = {
  id: string;
  group: AchievementGroup;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: number;
  titleReward?: string;
};

const MINIBOSS_IDS = WORLDS.flatMap(({ boss }) => boss?.isMini ? [boss.id] : []);

export const ACHIEVEMENTS_ROOT: Achievement[] = [
  { id: "first_query", group: "campaign", title: "Primeiro Script", description: "Complete seu primeiro desafio Python", icon: "/achievements/first_query.webp", unlocked: false, titleReward: "Aprendiz do Core" },
  { id: "xp_250_explorer", group: "xp", title: "250 XP", description: "Acumule 250 XP", icon: "/achievements/xp_bronze.webp", unlocked: false, titleReward: "Visitante do Porto" },
  { id: "xp_500", group: "xp", title: "500 XP", description: "Acumule 500 XP", icon: "/achievements/xp_500.webp", unlocked: false, titleReward: "Explorador Python" },
  { id: "xp_1000", group: "xp", title: "1.000 XP", description: "Acumule 1.000 XP", icon: "/achievements/xp_1000.webp", unlocked: false, titleReward: "Praticante Python" },
  { id: "xp_1500_dedicated", group: "xp", title: "1.500 XP", description: "Acumule 1.500 XP", icon: "/achievements/xp_scroll.webp", unlocked: false, titleReward: "Construtor de Scripts" },
  { id: "world_vila-variaveis_complete", group: "campaign", title: "Alpha Liberado", description: "Complete todos os desafios do Terminal Alpha", icon: "/achievements/village.webp", unlocked: false, titleReward: "Técnico Alpha" },
  { id: "world_vale-condicoes_complete", group: "campaign", title: "Nó Mapeado", description: "Complete todos os desafios do Nó de Roteamento", icon: "/achievements/valley.webp", unlocked: false, titleReward: "Guia de Decisões" },
  { id: "world_ninho-listas_complete", group: "campaign", title: "Ninho Organizado", description: "Complete todos os desafios do Ninho das Listas", icon: "/achievements/nest.webp", unlocked: false, titleReward: "Colecionador de Listas" },
  { id: "world_montanha-loops_complete", group: "campaign", title: "Ciclos Sincronizados", description: "Complete todos os desafios do Setor de Iteração", icon: "/achievements/mountain.webp", unlocked: false, titleReward: "Operador de Ciclos" },
  { id: "world_floresta-funcoes_complete", group: "campaign", title: "Repositório Completo", description: "Complete todos os desafios do Repositório de Funções", icon: "/achievements/forest.webp", unlocked: false, titleReward: "Artesão de Funções" },

  { id: "no_hints", group: "practice", title: "Sem Rodinhas", description: "Complete 3 desafios sem usar dicas", icon: "/achievements/no_hints.webp", unlocked: false, titleReward: "Autônomo" },
  { id: "hints_used_5", group: "practice", title: "Aprender com Dicas", description: "Complete 5 desafios usando pelo menos uma dica em cada", icon: "/achievements/hints.webp", unlocked: false, titleReward: "Investigador" },
  { id: "first_try_1", group: "practice", title: "3 de Primeira", description: "Complete 3 desafios na primeira tentativa", icon: "/achievements/precision.webp", unlocked: false, titleReward: "Precisão Inicial" },
  { id: "perfect_world", group: "practice", title: "Setor sem Dicas", description: "Complete um mundo inteiro sem usar dicas", icon: "/achievements/perfect.webp", unlocked: false, titleReward: "Código Puro" },
  { id: "two_worlds_complete", group: "campaign", title: "Dois Setores Completos", description: "Complete 2 mundos inteiros", icon: "/achievements/double_explorer.webp", unlocked: false, titleReward: "Navegador da Rede" },
  { id: "all_worlds_started", group: "campaign", title: "Passaporte Carimbado", description: "Complete pelo menos 1 desafio em cada mundo", icon: "/achievements/passport.webp", unlocked: false, titleReward: "Viajante Python" },
  { id: "all_complete", group: "campaign", title: "Mestre do Protocolo", description: "Complete todos os desafios do jogo", icon: "/achievements/master.webp", unlocked: false, titleReward: "Mestre do Protocolo" },
  { id: "streak_3", group: "practice", title: "3 Dias Seguidos", description: "Mantenha uma sequência de 3 dias ativos", icon: "/achievements/streak.webp", unlocked: false, titleReward: "Infiltrador" },
  { id: "streak_7", group: "practice", title: "7 Dias Seguidos", description: "Mantenha uma sequência de 7 dias ativos", icon: "/achievements/ghost.webp", unlocked: false, titleReward: "Sombra do Core" },
  { id: "streak_14", group: "practice", title: "14 Dias Seguidos", description: "Mantenha uma sequência de 14 dias ativos", icon: "/achievements/streak_14.webp", unlocked: false, titleReward: "Lenda Viva" },
  { id: "streak_30", group: "practice", title: "30 Dias Seguidos", description: "Mantenha uma sequência de 30 dias ativos", icon: "/achievements/streak_30.webp", unlocked: false, titleReward: "Viciado no Core" },
  { id: "xp_3000", group: "xp", title: "3.000 XP", description: "Acumule 3.000 XP", icon: "/achievements/xp_guru.webp", unlocked: false, titleReward: "Transcendente" },
  { id: "xp_5000", group: "xp", title: "5.000 XP", description: "Acumule 5.000 XP", icon: "/achievements/xp_5000.webp", unlocked: false, titleReward: "Deus da Máquina" },
  { id: "first_try_10", group: "practice", title: "10 de Primeira", description: "Complete 10 desafios na primeira tentativa", icon: "/achievements/precision_master.webp", unlocked: false, titleReward: "Sniper" },
  { id: "first_try_20", group: "practice", title: "20 de Primeira", description: "Complete 20 desafios na primeira tentativa", icon: "/achievements/first_try_20.webp", unlocked: false, titleReward: "Ciborgue" },
  { id: "hints_used_1", group: "practice", title: "Primeira Dica", description: "Complete um desafio em que você usou uma dica", icon: "/achievements/first_hint.webp", unlocked: false, titleReward: "Buscador" },
  { id: "no_hints_10", group: "practice", title: "10 sem Dicas", description: "Complete 10 desafios sem usar dicas", icon: "/achievements/no_hints_10.webp", unlocked: false, titleReward: "Mente Focada" },
  { id: "four_worlds_complete", group: "campaign", title: "Quatro Setores Completos", description: "Complete 4 mundos inteiros", icon: "/achievements/four_worlds.webp", unlocked: false, titleReward: "Comandante de Setor" },
  { id: "perfect_3_worlds", group: "practice", title: "Três Setores sem Dicas", description: "Complete 3 mundos sem usar dicas", icon: "/achievements/trinity.webp", unlocked: false, titleReward: "Guardião do Distrito" },
  { id: "all_perfect_worlds", group: "practice", title: "Campanha sem Dicas", description: "Complete todos os mundos disponíveis sem usar dicas", icon: "/achievements/nirvana.webp", unlocked: false, titleReward: "O Iluminado" },
  { id: "boss_kernel_panic", group: "campaign", title: "Fim do Ato 1", description: "Derrote o Kernel Panic no Bunker de Exceções", icon: "/achievements/kernel_panic.webp", unlocked: false, titleReward: "Rompe-Bunker" },
  { id: "boss_aurora_minibosses", group: "campaign", title: "Contramedidas Desativadas", description: "Derrote os sete mini-chefes do Ato 2", icon: "/achievements/aurora_minibosses.webp", unlocked: false, titleReward: "Operador do Core" },
  { id: "boss_aurora", group: "campaign", title: "Diretiva Reescrita", description: "Derrote AURORA no Oráculo Generativo", icon: "/achievements/aurora.webp", unlocked: false, titleReward: "Operador Lendário" },
];

/** Títulos renomeados: saves antigos com o nome velho passam a usar o novo. */
export const LEGACY_TITLE_REWARDS: Record<string, string> = {
  "Aprendiz Aurora": "Aprendiz do Core",
  "Navegador Aurora": "Navegador da Rede",
  "Técnico da Vila": "Técnico Alpha",
  "Arquiteto Neo": "Guardião do Distrito",
  "Neo Architect": "Guardião do Distrito",
};

export function getAchievementConditions(state: any) {
  const completed = Object.entries(state.challengeProgress).filter(([, v]: any) => v.completed);
  const completedIds = completed.map(([id]) => id);
  const totalInGame = WORLDS.reduce((acc, world) => acc + world.challenges.length, 0);
  const noHintsCompleted = completed.filter(([, v]: any) => v.hintsUsed === 0);
  const hintsUsedCompleted = completed.filter(([, v]: any) => v.hintsUsed > 0);
  const firstTryCompleted = completed.filter(([, v]: any) => v.attempts === 1);
  const worldsCompleted = WORLDS.filter((world) => {
    const ids = world.challenges.map((c) => c.id);
    return ids.length > 0 && ids.every((id) => completedIds.includes(id));
  }).length;

  const conditions: Record<string, boolean> = {
    first_query: completed.length >= 1,
    xp_250_explorer: state.totalXP >= 250,
    xp_500: state.totalXP >= 500,
    xp_1000: state.totalXP >= 1000,
    xp_1500_dedicated: state.totalXP >= 1500,
    no_hints: noHintsCompleted.length >= 3,
    hints_used_5: hintsUsedCompleted.length >= 5,
    first_try_1: firstTryCompleted.length >= 3,
    two_worlds_complete: worldsCompleted >= 2,
    four_worlds_complete: worldsCompleted >= 4,
    all_complete: completed.length === totalInGame && totalInGame > 0,
    streak_3: state.streak >= 3,
    streak_7: state.streak >= 7,
    streak_14: state.streak >= 14,
    streak_30: state.streak >= 30,
    xp_3000: state.totalXP >= 3000,
    xp_5000: state.totalXP >= 5000,
    first_try_10: firstTryCompleted.length >= 10,
    first_try_20: firstTryCompleted.length >= 20,
    no_hints_10: noHintsCompleted.length >= 10,
    hints_used_1: hintsUsedCompleted.length >= 1,
    boss_kernel_panic: Boolean(state.bossProgress?.["boss-bunker-excecoes"]?.defeated),
    boss_aurora_minibosses: MINIBOSS_IDS.length > 0 &&
      MINIBOSS_IDS.every((id) => Boolean(state.bossProgress?.[id]?.defeated)),
    boss_aurora: Boolean(state.bossProgress?.["boss-oraculo-generativo"]?.defeated),
    all_worlds_started: WORLDS.every((world) =>
      world.challenges.some((c) => completedIds.includes(c.id))
    ),
    perfect_world: WORLDS.some((world) => {
      const ids = world.challenges.map((c) => c.id);
      return ids.length > 0 &&
        ids.every((id) => completedIds.includes(id)) &&
        ids.every((id) => (state.challengeProgress[id]?.hintsUsed ?? 0) === 0);
    }),
    perfect_3_worlds: WORLDS.filter((world) => {
      const ids = world.challenges.map((c) => c.id);
      return ids.length > 0 &&
        ids.every((id) => completedIds.includes(id)) &&
        ids.every((id) => (state.challengeProgress[id]?.hintsUsed ?? 0) === 0);
    }).length >= 3,
    all_perfect_worlds: WORLDS.filter((world) => {
      const ids = world.challenges.map((c) => c.id);
      return ids.length > 0 &&
        ids.every((id) => completedIds.includes(id)) &&
        ids.every((id) => (state.challengeProgress[id]?.hintsUsed ?? 0) === 0);
    }).length === WORLDS.length && WORLDS.length > 0,
  };


  for (const world of WORLDS) {
    const ids = world.challenges.map((c) => c.id);
    conditions[`world_${world.id}_complete`] =
      ids.length > 0 && ids.every((id) => completedIds.includes(id));
  }

  return conditions;
}
