import type { AppLanguage } from "@/contexts/LanguageContext";
import { ACHIEVEMENTS_ROOT, type Achievement } from "@/lib/achievements";
import type { BossChallenge, Challenge, World } from "@/lib/types";
import {
  ACHIEVEMENTS_EN,
  BOSSES_EN,
  LEVEL_TITLES_EN,
  WORLD_TAGS_EN,
  WORLDS_EN,
  type LocalizedChallengeFields,
} from "./worlds_en";
import { CHALLENGES_EN_1A } from "./challenges_en_1a";
import { CHALLENGES_EN_1B } from "./challenges_en_1b";
import { CHALLENGES_EN_2A } from "./challenges_en_2a";
import { CHALLENGES_EN_2B } from "./challenges_en_2b";
import { CHALLENGES_EN_DS1A } from "./challenges_en_ds1a";
import { CHALLENGES_EN_DS1B } from "./challenges_en_ds1b";
import { CHALLENGES_EN_DS2A } from "./challenges_en_ds2a";
import { CHALLENGES_EN_DS2B } from "./challenges_en_ds2b";
import { STARTER_COMMENTS_EN } from "./starter_comments_en";
import {
  BOSS_CODE_EN,
  CHALLENGE_CODE_EN,
  bossSource,
  challengeSource,
  fingerprint,
  type ChallengeCodeEn,
} from "./challenge_code_en";

export const CHALLENGES_EN: Record<string, LocalizedChallengeFields> = {
  ...CHALLENGES_EN_1A,
  ...CHALLENGES_EN_1B,
  ...CHALLENGES_EN_2A,
  ...CHALLENGES_EN_2B,
  ...CHALLENGES_EN_DS1A,
  ...CHALLENGES_EN_DS1B,
  ...CHALLENGES_EN_DS2A,
  ...CHALLENGES_EN_DS2B,
};

/** Index of the "#" that starts a comment, ignoring any "#" inside a quoted string. */
function findCommentStart(line: string): number {
  let quote: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === "'" || ch === '"') {
      quote = ch;
    } else if (ch === "#") {
      return i;
    }
  }
  return -1;
}

/** Translates the comments of a starter code to English; code and strings stay as they are. */
export function localizeStarterComments(code: string): string {
  return code
    .split("\n")
    .map((line) => {
      const hash = findCommentStart(line);
      if (hash < 0) return line;
      const en = STARTER_COMMENTS_EN[line.slice(hash + 1).trim()];
      return en ? `${line.slice(0, hash + 1)} ${en}` : line;
    })
    .join("\n");
}

const freshCode = new Map<string, boolean>();

/**
 * English code for a challenge or boss (names, strings, tests and solution), as long as it
 * was generated from the current Portuguese code. A stale translation is ignored, so the
 * challenge keeps its Portuguese code and still validates.
 */
function isFresh(id: string, generatedFrom: string, source: () => string): boolean {
  let fresh = freshCode.get(id);
  if (fresh === undefined) {
    fresh = generatedFrom === fingerprint(source());
    freshCode.set(id, fresh);
    if (!fresh && import.meta.env.DEV) {
      console.warn(`English code for ${id} is out of date; run scripts/code-i18n (see its README).`);
    }
  }
  return fresh;
}

function getChallengeCodeEn(challenge: Challenge): ChallengeCodeEn | undefined {
  const code = CHALLENGE_CODE_EN[challenge.id];
  return code && isFresh(challenge.id, code.source, () => challengeSource(challenge)) ? code : undefined;
}

/** Returns a challenge localized to the active language, including its English code when available. */
export function getLocalizedChallenge(challenge: Challenge, lang: AppLanguage): Challenge {
  if (lang !== "en") return challenge;
  const tr = CHALLENGES_EN[challenge.id];
  if (!tr) return challenge;
  const code = getChallengeCodeEn(challenge);

  return {
    ...challenge,
    ...(code
      ? {
          setupCode: code.setupCode ?? challenge.setupCode,
          testCode: code.testCode ?? challenge.testCode,
          solution: code.solution ?? challenge.solution,
          expectedOutput: code.expectedOutput ?? challenge.expectedOutput,
          checkFeedback: code.checkFeedback ?? challenge.checkFeedback,
        }
      : {}),
    title: tr.title,
    description: tr.description,
    narrative: tr.narrative,
    concept: tr.concept,
    conceptExplanation: tr.conceptExplanation,
    starterCode: code?.starterCode ?? tr.starterCode ?? localizeStarterComments(challenge.starterCode),
    hints: challenge.hints.map((hint, idx) => ({
      ...hint,
      text: tr.hints[idx] ?? hint.text,
    })),
    ...(challenge.introStory !== undefined
      ? { introStory: tr.introStory ?? challenge.introStory }
      : {}),
    ...(challenge.successStory !== undefined
      ? { successStory: tr.successStory ?? challenge.successStory }
      : {}),
    ...(challenge.brief !== undefined ? { brief: tr.brief ?? challenge.brief } : {}),
  };
}

/** Returns a boss challenge localized to the active language, including its English code when available. */
export function getLocalizedBoss(boss: BossChallenge, lang: AppLanguage): BossChallenge {
  if (lang !== "en") return boss;
  const tr = BOSSES_EN[boss.id];
  if (!tr) return boss;
  const generated = BOSS_CODE_EN[boss.id];
  const codeActs =
    generated && isFresh(boss.id, generated.source, () => bossSource(boss.acts)) ? generated.acts : undefined;

  return {
    ...boss,
    title: tr.title,
    codename: tr.codename,
    intro: tr.intro,
    finalStory: tr.finalStory,
    acts: boss.acts.map((act, actIdx) => {
      const trAct = tr.acts[actIdx];
      if (!trAct) return act;
      const code = codeActs?.[actIdx];
      return {
        ...act,
        title: trAct.title,
        narrative: trAct.narrative,
        setupCode: code?.setupCode ?? act.setupCode,
        ...(act.starterHint !== undefined
          ? { starterHint: code?.starterHint ?? localizeStarterComments(act.starterHint) }
          : {}),
        objectives: act.objectives.map((obj, objIdx) => ({
          ...obj,
          check: code?.checks[objIdx] ?? obj.check,
          label: trAct.objectives[objIdx] ?? obj.label,
        })),
        hints: act.hints.map((hint, hintIdx) => ({
          ...hint,
          text: trAct.hints[hintIdx] ?? hint.text,
        })),
      };
    }),
  };
}

/** Returns a world with localized metadata, challenges, and boss encounter. */
export function getLocalizedWorld(world: World, lang: AppLanguage): World {
  if (lang !== "en") return world;
  const tr = WORLDS_EN[world.id];

  return {
    ...world,
    ...(tr ? { title: tr.title, subtitle: tr.subtitle, lore: tr.lore } : {}),
    challenges: world.challenges.map((c) => getLocalizedChallenge(c, lang)),
    ...(world.boss ? { boss: getLocalizedBoss(world.boss, lang) } : {}),
  };
}

/** Returns an achievement localized to the active language. */
export function getLocalizedAchievement(achievement: Achievement, lang: AppLanguage): Achievement {
  if (lang !== "en") return achievement;
  const tr = ACHIEVEMENTS_EN[achievement.id];
  if (!tr) return achievement;

  return {
    ...achievement,
    title: tr.title,
    description: tr.description,
    ...(tr.titleReward !== undefined ? { titleReward: tr.titleReward } : {}),
  };
}

/** Translates an unlocked title reward string stored in PT-BR state when running in EN-US. */
export function getLocalizedTitleReward(
  reward: string | null | undefined,
  lang: AppLanguage
): string | null {
  if (!reward) return null;
  if (lang !== "en") return reward;
  const match = ACHIEVEMENTS_ROOT.find((a) => a.titleReward === reward);
  if (!match) return reward;
  return ACHIEVEMENTS_EN[match.id]?.titleReward ?? reward;
}

/** Translates a player level title returned from getPlayerLevel() when running in EN-US. */
export function getLocalizedLevelTitle(title: string, lang: AppLanguage): string {
  if (lang !== "en") return title;
  return LEVEL_TITLES_EN[title] ?? title;
}

/** Returns a localized world tag pill label. */
export function getLocalizedWorldTag(
  worldId: string,
  fallback: string,
  lang: AppLanguage
): string {
  if (lang !== "en") return fallback;
  return WORLD_TAGS_EN[worldId] ?? fallback;
}

