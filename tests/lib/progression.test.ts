/**
 * Progressão narrativa: setores abrem por marcos da história, nunca por XP.
 * Cobre os planos dos setores, as regras de missão, as avaliações de
 * proficiência, a migração dos saves antigos, as recompensas, as conquistas,
 * a ausência de softlocks e três perfis de jogador.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { gameReducer, INITIAL_STATE } from "../../client/src/contexts/gameReducer";
import {
  ACHIEVEMENTS_ROOT,
  getAchievementConditions,
  isAchievementListed,
} from "../../client/src/lib/achievements";
import { WORLDS } from "../../client/src/lib/challenges";
import { getWorldUnlockStatus } from "../../client/src/lib/gameLogic";
import type { GameState } from "../../client/src/lib/gameTypes";
import { getChallengeType } from "../../client/src/lib/modalities/registry";
import { ASSESSMENTS, getAssessment } from "../../client/src/lib/progression/assessments";
import {
  INITIAL_PROGRESSION,
  LEGACY_UNLOCK_XP,
  PROGRESSION_VERSION,
  mergeProgression,
  migrateProgression,
  readProgression,
} from "../../client/src/lib/progression/migration";
import { SECTOR_PLANS, getSectorPlan } from "../../client/src/lib/progression/plans";
import {
  getMainProgress,
  getMissionGroups,
  getMissionStatus,
  getMissionType,
  getNextMission,
  getRecoveredRewards,
  getSectorStatus,
  isBossUnlocked,
  isMilestoneReached,
  isSectorClassified,
  isSectorUnlocked,
} from "../../client/src/lib/progression/rules";
import { computeSkills, getChallengeSkills } from "../../client/src/lib/progression/skills";
import type { ChallengeType } from "../../client/src/lib/types";

const VILA = "vila-variaveis";
const VALE = "vale-condicoes";
const NINHO = "ninho-listas";
const VILA_CERT = "cert-vila-variaveis";
const VALE_CERT = "cert-vale-condicoes";

const world = (id: string) => WORLDS.find((w) => w.id === id)!;
const challenge = (id: string) => WORLDS.flatMap((w) => w.challenges).find((c) => c.id === id)!;
const ids = (list: { id: string }[]) => list.map(({ id }) => id);
const mainIds = (worldId: string) => ids(getMissionGroups(world(worldId)).main);
const optionalIds = (worldId: string) => {
  const { side, practice } = getMissionGroups(world(worldId));
  return ids([...side, ...practice]);
};

const fresh = (): GameState => ({
  ...INITIAL_STATE,
  challengeProgress: {},
  bossProgress: {},
  progression: INITIAL_PROGRESSION,
});

type Play = { hintsUsed?: number; attempts?: number };

const complete = (state: GameState, challengeIds: string[], play: Play = {}) =>
  challengeIds.reduce(
    (s, id) =>
      gameReducer(s, {
        type: "COMPLETE_CHALLENGE",
        challengeId: id,
        xp: challenge(id).xpReward,
        hintsUsed: play.hintsUsed ?? 0,
        attempts: play.attempts ?? 1,
        charCount: 40,
      }),
    state,
  );

const pass = (state: GameState, assessmentId: string) =>
  gameReducer(state, { type: "PASS_ASSESSMENT", assessmentId });

/** Joga as missões principais de um setor, na ordem, pulando as dispensadas. */
const playMainRoute = (state: GameState, worldId: string, play?: Play) =>
  complete(
    state,
    mainIds(worldId).filter((id) => getMissionStatus(challenge(id), world(worldId), state) !== "waived"),
    play,
  );

const unlockedSectors = (state: GameState) => WORLDS.filter((w) => isSectorUnlocked(w.id, state)).map((w) => w.id);

const typeOf = (type: ChallengeType) =>
  WORLDS.flatMap((w) => w.challenges).find((c) => getChallengeType(c) === type)!.id;

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("planos dos setores", () => {
  it("todo setor tem plano com textos nos dois idiomas", () => {
    expect(SECTOR_PLANS.map((p) => p.worldId).sort()).toEqual(WORLDS.map((w) => w.id).sort());
    for (const plan of SECTOR_PLANS) {
      const texts = [
        plan.requirement,
        ...Object.values(plan.states),
        plan.milestone.title,
        plan.milestone.reward.title,
        plan.milestone.reward.text,
      ];
      for (const text of texts) {
        expect(text.pt.trim(), plan.worldId).not.toBe("");
        expect(text.en.trim(), plan.worldId).not.toBe("");
      }
    }
  });

  it("nos setores classificados, principal, secundária e prática dividem os 30 desafios sem sobrar nem repetir", () => {
    const classified = SECTOR_PLANS.filter((p) => p.missions);
    expect(classified.map((p) => p.worldId).sort()).toEqual([VALE, VILA]);
    for (const plan of classified) {
      const listed = Object.values(plan.missions!).flat();
      expect(new Set(listed).size, plan.worldId).toBe(listed.length);
      expect([...listed].sort()).toEqual(ids(world(plan.worldId).challenges).sort());
      expect(plan.missions!.main.length).toBeGreaterThan(0);
    }
  });

  it("setores ainda não classificados tratam todo desafio como principal", () => {
    const ninho = world(NINHO);
    expect(isSectorClassified(NINHO)).toBe(false);
    expect(getMissionGroups(ninho).main).toHaveLength(ninho.challenges.length);
  });

  it("o grafo de desbloqueio não tem ciclos e todo setor chega a um início", () => {
    const byId = new Map(SECTOR_PLANS.map((p) => [p.worldId, p]));
    for (const plan of SECTOR_PLANS) {
      const seen = new Set<string>();
      let current = plan;
      while (current.unlock.kind === "milestone") {
        expect(seen.has(current.worldId), `ciclo em ${plan.worldId}`).toBe(false);
        seen.add(current.worldId);
        const previous = byId.get(current.unlock.worldId);
        expect(previous, `${current.worldId} depende de setor inexistente`).toBeDefined();
        expect(previous!.worldId).not.toBe(current.worldId);
        current = previous!;
      }
      expect(current.unlock.kind).toBe("start");
    }
  });

  it("cada avaliação dispensa só missões principais do próprio setor e pertence ao plano dele", () => {
    for (const assessment of ASSESSMENTS) {
      expect(getSectorPlan(assessment.worldId)?.assessmentId).toBe(assessment.id);
      for (const id of assessment.waives) {
        expect(challenge(id)?.worldId, id).toBe(assessment.worldId);
        expect(getMissionType(id), id).toBe("main");
      }
      // Sobra história para jogar: a avaliação nunca dispensa o setor inteiro.
      expect(assessment.waives.length).toBeLessThan(mainIds(assessment.worldId).length);
      for (const lang of ["pt", "en"] as const) {
        expect(assessment.summary[lang].trim()).not.toBe("");
        expect(assessment.challenge[lang].brief?.answerKey).toBeDefined();
      }
    }
  });
});

describe("desbloqueio narrativo, sem XP", () => {
  it("no começo só abre o primeiro setor de cada trilha", () => {
    expect(unlockedSectors(fresh())).toEqual([VILA, "refinaria-dados"]);
  });

  it("XP não abre nem fecha setor", () => {
    vi.stubEnv("VITE_DEMO", "");
    const states = [fresh(), playMainRoute(fresh(), VILA), complete(fresh(), [challenge(mainIds(NINHO)[0]).id])];
    for (const state of states) {
      const rich = { ...state, totalXP: 10_000_000 };
      const broke = { ...state, totalXP: 0 };
      for (const w of WORLDS) {
        expect(getWorldUnlockStatus(w.id, rich, false), w.id).toBe(getWorldUnlockStatus(w.id, broke, false));
      }
    }
    expect(getWorldUnlockStatus(VALE, { ...fresh(), totalXP: 10_000_000 }, false)).toBe(false);
  });

  it("o marco do setor anterior abre o próximo, mesmo sem nenhum XP", () => {
    const state = { ...playMainRoute(fresh(), VILA), totalXP: 0 };
    expect(isMilestoneReached(VILA, state)).toBe(true);
    expect(isSectorUnlocked(VALE, state)).toBe(true);
    expect(isSectorUnlocked(NINHO, state)).toBe(false);
  });

  it("missões opcionais não abrem o próximo setor", () => {
    const state = complete(fresh(), [mainIds(VILA)[0], ...optionalIds(VILA)]);
    expect(isSectorUnlocked(VALE, state)).toBe(false);
  });

  it("missões principais seguem em ordem e as opcionais abrem com a principal anterior", () => {
    const vila = world(VILA);
    const [first, second] = getMissionGroups(vila).main;
    const optional = vila.challenges.find(
      (c) => getMissionType(c.id) !== "main" && vila.challenges.indexOf(c) > vila.challenges.indexOf(first),
    )!;
    let state = fresh();
    expect(getMissionStatus(first, vila, state)).toBe("available");
    expect(getMissionStatus(second, vila, state)).toBe("locked");
    state = complete(state, [first.id]);
    expect(getMissionStatus(second, vila, state)).toBe("available");
    const before = getMissionGroups(vila).main.filter((m) => vila.challenges.indexOf(m) < vila.challenges.indexOf(optional));
    state = complete(fresh(), ids(before));
    expect(getMissionStatus(optional, vila, state)).toBe("available");
  });

  it("o estado do setor vai de bloqueado a restaurado", () => {
    let state = fresh();
    expect(getSectorStatus(VALE, state)).toBe("locked");
    expect(getSectorStatus(VILA, state)).toBe("available");
    state = complete(state, [mainIds(VILA)[0]]);
    expect(getSectorStatus(VILA, state)).toBe("in-progress");
    state = playMainRoute(state, VILA);
    expect(getSectorStatus(VILA, state)).toBe("restored");
    expect(getSectorStatus(VALE, state)).toBe("available");
  });

  it("concluir as principais não marca as opcionais, que seguem disponíveis", () => {
    const state = playMainRoute(fresh(), VILA);
    for (const id of optionalIds(VILA)) {
      expect(state.challengeProgress[id]?.completed, id).toBeFalsy();
      expect(getMissionStatus(challenge(id), world(VILA), state), id).toBe("available");
    }
    expect(getNextMission(world(VILA), state)?.id).toBe(getMissionGroups(world(VILA)).side[0].id);
  });

  it("o chefe de setor classificado abre no marco; os outros mantêm o limiar", () => {
    const vila = world(VILA);
    const nearly = complete(fresh(), mainIds(VILA).slice(0, -1));
    expect(isBossUnlocked(vila, nearly)).toBe(false);
    expect(isBossUnlocked(vila, playMainRoute(fresh(), VILA))).toBe(true);
    const ninho = world(NINHO);
    const threshold = Math.ceil(ninho.challenges.length * ninho.boss!.unlockThreshold);
    expect(isBossUnlocked(ninho, complete(fresh(), ids(ninho.challenges.slice(0, threshold))))).toBe(true);
    expect(isBossUnlocked(ninho, complete(fresh(), ids(ninho.challenges.slice(0, threshold - 1))))).toBe(false);
  });

  it("setor com progresso nunca volta a fechar", () => {
    const state = complete(fresh(), [mainIds(NINHO)[0]]);
    expect(isMilestoneReached(VALE, state)).toBe(false);
    expect(isSectorUnlocked(NINHO, state)).toBe(true);
  });

  it("Exploração livre e o modo dev abrem todos os setores e missões", () => {
    const state = fresh();
    for (const options of [{ mode: "explore" as const }, { devMode: true }]) {
      for (const w of WORLDS) {
        expect(isSectorUnlocked(w.id, state, options), w.id).toBe(true);
        expect(getMissionStatus(w.challenges.at(-1)!, w, state, options), w.id).toBe("available");
      }
    }
  });
});

describe("avaliações de proficiência", () => {
  it("dispensa missões sem marcá-las como resolvidas e sem dar XP", () => {
    const state = pass(fresh(), VILA_CERT);
    const waived = getAssessment(VILA_CERT)!.waives;
    expect(state.totalXP).toBe(0);
    expect(state.challengeProgress).toEqual({});
    for (const id of waived) expect(getMissionStatus(challenge(id), world(VILA), state)).toBe("waived");
    expect(getMainProgress(world(VILA), state).done).toBe(waived.length);
    expect(getAchievementConditions(state).first_query).toBe(false);
  });

  it("com a avaliação, as principais restantes bastam para o marco", () => {
    const state = playMainRoute(pass(fresh(), VILA_CERT), VILA);
    const played = Object.keys(state.challengeProgress);
    expect(played.length).toBe(mainIds(VILA).length - getAssessment(VILA_CERT)!.waives.length);
    expect(isMilestoneReached(VILA, state)).toBe(true);
    expect(isSectorUnlocked(VALE, state)).toBe(true);
  });

  it("uma missão dispensada continua jogável e, se resolvida, conta como resolvida", () => {
    const [id] = getAssessment(VILA_CERT)!.waives;
    const state = complete(pass(fresh(), VILA_CERT), [id]);
    expect(getMissionStatus(challenge(id), world(VILA), state)).toBe("completed");
  });

  it("aprovar de novo não muda a data da primeira aprovação", () => {
    const first = pass(fresh(), VILA_CERT);
    const again = pass(first, VILA_CERT);
    expect(again).toBe(first);
  });

  it("a avaliação conta como domínio demonstrado das habilidades dela", () => {
    const skills = computeSkills(pass(fresh(), VILA_CERT));
    for (const id of getAssessment(VILA_CERT)!.skills) {
      expect(skills.find((s) => s.id === id)?.level).toBe("demonstrated");
    }
  });
});

describe("migração de saves antigos", () => {
  const legacySave = (totalXP: number, completedIds: string[] = []): GameState => {
    const state = complete(fresh(), completedIds);
    const unlocked = ACHIEVEMENTS_ROOT.map((a) =>
      a.id === "xp_500" || a.id === "streak_3" ? { ...a, unlocked: true, unlockedAt: 1 } : a,
    );
    const { progression: _drop, ...withoutProgression } = { ...state, totalXP, achievements: unlocked, streak: 4 };
    return withoutProgression as GameState;
  };

  it("todo setor que o XP já tinha aberto continua aberto", () => {
    for (const [worldId, xp] of Object.entries(LEGACY_UNLOCK_XP)) {
      const migrated = migrateProgression(legacySave(xp));
      expect(isSectorUnlocked(worldId, migrated), worldId).toBe(true);
    }
    expect(migrateProgression(legacySave(8499)).progression!.legacySectors).toEqual([]);
  });

  it("setores com desafio resolvido entram como abertos", () => {
    const migrated = migrateProgression(legacySave(0, [mainIds(NINHO)[0]]));
    expect(migrated.progression!.legacySectors).toContain(NINHO);
  });

  it("preserva desafios, XP, conquistas e chefes", () => {
    const save = { ...legacySave(9000, mainIds(VILA).slice(0, 3)), bossProgress: { x: { defeated: true } } } as GameState;
    const migrated = migrateProgression(save);
    expect(migrated.challengeProgress).toEqual(save.challengeProgress);
    expect(migrated.totalXP).toBe(9000);
    expect(migrated.achievements).toEqual(save.achievements);
    expect(migrated.bossProgress).toEqual(save.bossProgress);
    expect(migrated.progression!.version).toBe(PROGRESSION_VERSION);
  });

  it("é idempotente e não reabre nada num save já migrado", () => {
    const once = migrateProgression(legacySave(40_000));
    expect(migrateProgression(once)).toEqual(once);
    const current = { ...fresh(), totalXP: 1_000_000 };
    expect(migrateProgression(current).progression).toEqual(INITIAL_PROGRESSION);
  });

  it("ao carregar, mantém as conquistas aposentadas já ganhas", () => {
    const loaded = gameReducer(fresh(), { type: "LOAD_STATE", state: legacySave(9000) });
    const xp500 = loaded.achievements.find((a) => a.id === "xp_500")!;
    expect(xp500.unlocked).toBe(true);
    expect(xp500.retired).toBe(true);
    expect(isAchievementListed(xp500)).toBe(true);
    expect(loaded.totalXP).toBe(9000);
    expect(loaded.progression!.legacySectors).toContain(VALE);
  });

  it("lê e junta progressões de fontes diferentes sem perder nada", () => {
    expect(readProgression(null)).toBeUndefined();
    expect(readProgression([])).toBeUndefined();
    expect(readProgression({ legacySectors: [1, "a"], assessments: { x: { passedAt: "nope" }, y: { passedAt: 5 } } }))
      .toEqual({ version: 0, legacySectors: ["a"], assessments: { y: { passedAt: 5 } } });
    expect(mergeProgression(undefined, "lixo")).toBeUndefined();
    expect(
      mergeProgression(
        { version: 1, legacySectors: [NINHO], assessments: { [VILA_CERT]: { passedAt: 20 } } },
        { version: 1, legacySectors: [VALE], assessments: { [VILA_CERT]: { passedAt: 10 }, [VALE_CERT]: { passedAt: 30 } } },
      ),
    ).toEqual({
      version: 1,
      legacySectors: [NINHO, VALE].sort(),
      assessments: { [VILA_CERT]: { passedAt: 10 }, [VALE_CERT]: { passedAt: 30 } },
    });
  });
});

describe("recompensas narrativas", () => {
  it("cada marco entrega o seu arquivo, na ordem dos setores", () => {
    expect(getRecoveredRewards(fresh())).toEqual([]);
    let state = playMainRoute(fresh(), VILA);
    expect(getRecoveredRewards(state).map((r) => r.worldId)).toEqual([VILA]);
    expect(getRecoveredRewards(state)[0].milestone.reward.speaker).toBe("Lia");
    state = playMainRoute(pass(state, VALE_CERT), VALE);
    expect(getRecoveredRewards(state).map((r) => r.worldId)).toEqual([VILA, VALE]);
  });
});

describe("conquistas", () => {
  it("nenhuma condição depende de XP ou de dias seguidos", () => {
    const played = complete(fresh(), mainIds(VILA).slice(0, 5));
    const calm = getAchievementConditions({ ...played, totalXP: 0, streak: 0 });
    const grind = getAchievementConditions({ ...played, totalXP: 10_000_000, streak: 999 });
    expect(grind).toEqual(calm);
  });

  it("aposentadas ficam fora da lista enquanto não ganhas", () => {
    const retired = ACHIEVEMENTS_ROOT.filter((a) => a.retired);
    expect(ids(retired).sort()).toEqual(
      ["streak_3", "streak_7", "streak_14", "streak_30", "xp_250_explorer", "xp_500", "xp_1000", "xp_1500_dedicated", "xp_3000", "xp_5000"].sort(),
    );
    for (const a of retired) {
      expect(isAchievementListed(a)).toBe(false);
      expect(isAchievementListed({ ...a, unlocked: true })).toBe(true);
    }
  });

  it("os títulos das conquistas são únicos", () => {
    const titles = ACHIEVEMENTS_ROOT.flatMap((a) => (a.titleReward ? [a.titleReward] : []));
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("Primeira Transmissão chega com o marco do Terminal Alpha", () => {
    expect(getAchievementConditions(complete(fresh(), [mainIds(VILA)[0]])).first_transmission).toBe(false);
    expect(getAchievementConditions(playMainRoute(fresh(), VILA)).first_transmission).toBe(true);
    expect(getAchievementConditions(playMainRoute(pass(fresh(), VILA_CERT), VILA)).first_transmission).toBe(true);
  });

  it("as conquistas de investigação seguem a modalidade resolvida", () => {
    const debugging = complete(fresh(), [typeOf("debugging")]);
    let conditions = getAchievementConditions(debugging);
    expect(conditions.bug_hunter).toBe(false);
    expect(conditions.root_cause).toBe(false);
    conditions = getAchievementConditions(complete(debugging, [typeOf("troubleshooting")]));
    expect(conditions.bug_hunter).toBe(true);
    expect(conditions.root_cause).toBe(true);
    expect(getAchievementConditions(complete(fresh(), [typeOf("refactoring")])).clean_code).toBe(true);
    expect(getAchievementConditions(complete(fresh(), [typeOf("data-analysis")])).data_detective).toBe(true);
  });

  it("Restaurador de Sistemas e Scriptweaver pedem os marcos, não todo desafio", () => {
    let state = fresh();
    for (const w of WORLDS) state = playMainRoute(state, w.id);
    const conditions = getAchievementConditions(state);
    expect(conditions.system_restorer).toBe(true);
    expect(conditions.scriptweaver).toBe(true);
    expect(conditions.all_complete).toBe(false);
    expect(getAchievementConditions(fresh()).scriptweaver).toBe(false);
  });
});

describe("sem softlock", () => {
  it("jogando sempre a próxima missão aberta, o jogador termina todos os desafios", () => {
    let state = fresh();
    for (let guard = 0; guard < 1000; guard++) {
      const next = WORLDS.map((w) => getNextMission(w, state)).find(Boolean);
      if (!next) break;
      state = complete(state, [next.id]);
    }
    const all = WORLDS.flatMap((w) => w.challenges);
    expect(all.filter((c) => !state.challengeProgress[c.id]?.completed).map((c) => c.id)).toEqual([]);
    for (const w of WORLDS) {
      expect(getSectorStatus(w.id, state), w.id).toBe("restored");
      expect(isBossUnlocked(w, state), w.id).toBe(true);
    }
  });

  it("só com missões principais, toda a campanha abre e as opcionais ficam de lado", () => {
    let state = fresh();
    for (let guard = 0; guard < 1000; guard++) {
      const next = WORLDS.flatMap((w) => getMissionGroups(w).main.filter(
        (c) => getMissionStatus(c, w, state) === "available",
      ))[0];
      if (!next) break;
      state = complete(state, [next.id]);
    }
    expect(unlockedSectors(state)).toEqual(WORLDS.map((w) => w.id));
    expect(WORLDS.every((w) => isMilestoneReached(w.id, state))).toBe(true);
    expect(optionalIds(VILA).some((id) => state.challengeProgress[id]?.completed)).toBe(false);
  });
});

describe("três perfis de jogador", () => {
  it("iniciante: usa dicas e erra, sem perder XP nem progresso", () => {
    const state = playMainRoute(fresh(), VILA, { hintsUsed: 3, attempts: 6 });
    const xp = mainIds(VILA).reduce((sum, id) => sum + challenge(id).xpReward, 0);
    expect(state.totalXP).toBe(xp);
    expect(isSectorUnlocked(VALE, state)).toBe(true);
    expect(getNextMission(world(VALE), state)?.id).toBe(mainIds(VALE)[0]);
    const basics = computeSkills(state).find((s) => s.id === "python-basics")!;
    expect(basics.level).not.toBe("unexplored");
  });

  it("intermediário: passa na avaliação do Terminal Alpha e segue com menos missões", () => {
    const state = playMainRoute(pass(fresh(), VILA_CERT), VILA);
    const beginner = playMainRoute(fresh(), VILA);
    expect(Object.keys(state.challengeProgress).length).toBeLessThan(Object.keys(beginner.challengeProgress).length);
    expect(isSectorUnlocked(VALE, state)).toBe(true);
    for (const id of getAssessment(VILA_CERT)!.waives) expect(state.challengeProgress[id]).toBeUndefined();
  });

  it("experiente: passa nas duas avaliações e chega ao Ninho só com a história", () => {
    let state = pass(pass(fresh(), VILA_CERT), VALE_CERT);
    state = playMainRoute(playMainRoute(state, VILA), VALE);
    expect(isSectorUnlocked(NINHO, state)).toBe(true);
    const required = mainIds(VILA).length + mainIds(VALE).length;
    const waived = getAssessment(VILA_CERT)!.waives.length + getAssessment(VALE_CERT)!.waives.length;
    expect(Object.keys(state.challengeProgress)).toHaveLength(required - waived);
    const skills = computeSkills(state);
    expect(skills.find((s) => s.id === "conditionals")?.level).toBe("demonstrated");
  });
});

describe("domínio de habilidades", () => {
  it("começa não explorado e sobe com evidências", () => {
    expect(computeSkills(fresh()).every((s) => s.level === "unexplored")).toBe(true);
    const cond = world(VALE).challenges.filter((c) => getChallengeSkills(c).includes("conditionals"));
    const easy = cond.filter((c) => c.difficulty === "iniciante").slice(0, 2);
    const medium = cond.find((c) => c.difficulty === "intermediario")!;
    expect(easy).toHaveLength(2);
    const level = (list: string[]) =>
      computeSkills(complete(fresh(), list)).find((s) => s.id === "conditionals")!.level;
    expect(level([easy[0].id])).toBe("learning");
    expect(level([...ids(easy), easy[0].id])).toBe("learning");
    expect(level([...ids(easy), medium.id])).toBe("practiced");
  });

  it("vencer o chefe do setor demonstra o domínio", () => {
    const vale = world(VALE);
    const state = { ...fresh(), bossProgress: { [vale.boss!.id]: { defeated: true } } } as GameState;
    expect(computeSkills(state).find((s) => s.id === "conditionals")?.level).toBe("demonstrated");
  });
});
