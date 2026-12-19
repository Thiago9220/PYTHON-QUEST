/**
 * Partes do progresso que ficam no localStorage, fora do snapshot do jogo:
 * introduções e tours já vistos, transmissões de setor, avisos de setor
 * liberado e o curso de Redes. "Novo jogo" precisa apagá-las junto com o save,
 * senão o jogador recomeça sem as explicações iniciais.
 *
 * Preferências (idioma, volume, tema, nome do certificado...) continuam.
 * Na versão Steam, cada remoção também sai do steam_save.json pelo espelho
 * de desktopSettings.ts.
 */

type StorageLike = Pick<Storage, "key" | "length" | "removeItem">;

export const CYBER_FIRST_LESSON_KEY = "python_quest_cyber_first_lesson";
export const DOCKS_PROGRESS_KEY = "python_quest_network_docks_v1";
export const DOCKER_PROGRESS_KEY = "python_quest_docker_shift_v1";

const PROGRESS_KEYS = new Set([
  CYBER_FIRST_LESSON_KEY,
  DOCKS_PROGRESS_KEY,
  DOCKER_PROGRESS_KEY,
  "cyber_sim_intro",
  "docker_sim_intro_seen",
  "git_sim_intro_seen",
  "network_sim_intro_seen",
  "network_course_progress_v1",
]);

const PROGRESS_PREFIXES = [
  "python_quest_intro_seen_",
  "python_quest_arena_tour_seen:",
  "python_quest_sector_transmission:",
  "python_quest_notified_worlds_",
  "python_quest_completed_worlds_notif_",
];

export function isLocalProgressKey(key: string): boolean {
  return PROGRESS_KEYS.has(key) || PROGRESS_PREFIXES.some((prefix) => key.startsWith(prefix));
}

export function clearLocalProgress(storage: StorageLike): void {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key !== null && isLocalProgressKey(key)) keys.push(key);
  }
  for (const key of keys) storage.removeItem(key);
}
