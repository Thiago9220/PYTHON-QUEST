import { World, Challenge } from "./types";
import { VILA_VARIAVEIS_WORLD } from "./worlds/vila_variaveis";
import { VALE_CONDICOES_WORLD } from "./worlds/vale_condicoes";
import { MONTANHA_LOOPS_WORLD } from "./worlds/montanha_loops";
import { FLORESTA_FUNCOES_WORLD } from "./worlds/floresta_funcoes";
import { NINHO_LISTAS_WORLD } from "./worlds/ninho_listas";
import { CRIPTA_DICIONARIOS_WORLD } from "./worlds/cripta_dicionarios";
import { FORTALEZA_OOP_WORLD } from "./worlds/fortaleza_oop";
import { BUNKER_EXCECOES_WORLD } from "./worlds/bunker_excecoes";

// Módulos Data Science
import { REFINARIA_DADOS_WORLD } from "./worlds/refinaria_dados";
import { SALA_COMANDO_VISUAL_WORLD } from "./worlds/sala_comando_visual";
import { LABORATORIO_NEURAL_WORLD } from "./worlds/laboratorio_neural";
import { NUCLEO_SINTETICO_WORLD } from "./worlds/nucleo_sintetico";
import { CAMARA_PROBABILIDADES_WORLD } from "./worlds/camara_probabilidades";
import { CRONOGRAMA_TEMPORAL_WORLD } from "./worlds/cronograma_temporal";
import { SINTETIZADOR_LINGUAGEM_WORLD } from "./worlds/sintetizador_linguagem";
import { ORACULO_GENERATIVO_WORLD } from "./worlds/oraculo_generativo";

const UNLOCK_REQUIREMENT_RATIO = 0.9;
const UNLOCK_REQUIREMENT_ROUND_TO = 500;

const getWorldChallengeXp = (world: World) =>
  world.challenges.reduce((total, challenge) => total + challenge.xpReward, 0);

const roundUnlockRequirement = (xp: number) =>
  Math.round(xp / UNLOCK_REQUIREMENT_ROUND_TO) * UNLOCK_REQUIREMENT_ROUND_TO;

const applyProgressiveUnlockRequirements = (worlds: World[]): World[] => {
  let previousChallengeXp = 0;

  return worlds.map((world, index) => {
    const unlockRequirement =
      index === 0
        ? 0
        : roundUnlockRequirement(previousChallengeXp * UNLOCK_REQUIREMENT_RATIO);

    previousChallengeXp += getWorldChallengeXp(world);

    return {
      ...world,
      unlockRequirement,
    };
  });
};

const PYTHON_TRACK: World[] = [
  VILA_VARIAVEIS_WORLD,
  VALE_CONDICOES_WORLD,
  NINHO_LISTAS_WORLD,
  MONTANHA_LOOPS_WORLD,
  FLORESTA_FUNCOES_WORLD,
  CRIPTA_DICIONARIOS_WORLD,
  FORTALEZA_OOP_WORLD,
  BUNKER_EXCECOES_WORLD,
];

// Trilha avançada: começa aberta como a de Python, e o XP de cada setor conta
// só a partir do primeiro setor desta trilha.
const DATA_SCIENCE_TRACK: World[] = [
  REFINARIA_DADOS_WORLD,
  SALA_COMANDO_VISUAL_WORLD,
  LABORATORIO_NEURAL_WORLD,
  NUCLEO_SINTETICO_WORLD,
  CAMARA_PROBABILIDADES_WORLD,
  CRONOGRAMA_TEMPORAL_WORLD,
  SINTETIZADOR_LINGUAGEM_WORLD,
  ORACULO_GENERATIVO_WORLD,
];

export const WORLDS: World[] = [
  ...applyProgressiveUnlockRequirements(PYTHON_TRACK),
  ...applyProgressiveUnlockRequirements(DATA_SCIENCE_TRACK),
];

export function getAllChallenges(): Challenge[] {
  return WORLDS.flatMap((w) => w.challenges);
}

export function getChallengeById(id: string): Challenge | undefined {
  return getAllChallenges().find((c) => c.id === id);
}

export function getWorldById(id: string): World | undefined {
  return WORLDS.find((w) => w.id === id);
}
