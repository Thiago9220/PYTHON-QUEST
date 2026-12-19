/**
 * "Novo jogo" apaga o progresso que fica no localStorage, fora do save
 * (client/src/lib/localProgress.ts): introduções e tours voltam a aparecer,
 * e as preferências do jogador continuam.
 */
import { describe, expect, it } from "vitest";
import { clearLocalProgress, isLocalProgressKey } from "../../client/src/lib/localProgress";

function makeStorage(initial: Record<string, string>) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    get length() { return data.size; },
    key: (i: number) => [...data.keys()][i] ?? null,
    removeItem: (k: string) => { data.delete(k); },
  };
}

describe("clearLocalProgress", () => {
  it("apaga introduções, tours, transmissões, avisos de setor e o curso de Redes", () => {
    const storage = makeStorage({
      "python_quest_intro_seen_py-01": "true",
      "python_quest_intro_seen_py-02": "true",
      "python_quest_arena_tour_seen:steam-local-player": "true",
      "python_quest_sector_transmission:steam-local-player:vila-variaveis": "true",
      "python_quest_notified_worlds_steam-local-player": "[]",
      "python_quest_completed_worlds_notif_steam-local-player": "[]",
      git_sim_intro_seen: "true",
      docker_sim_intro_seen: "true",
      python_quest_docker_shift_v1: "3",
      network_sim_intro_seen: "true",
      python_quest_network_docks_v1: "4",
      cyber_sim_intro: "true",
      python_quest_cyber_first_lesson: "true",
      network_course_progress_v1: "{}",
    });

    clearLocalProgress(storage);

    expect([...storage.data.keys()]).toEqual([]);
  });

  it("mantém preferências, o snapshot e chaves de outros apps", () => {
    const kept = {
      python_quest_lang: "en",
      python_quest_volume: "0.5",
      python_quest_screen_shake: "false",
      python_quest_steam_profile: "{}",
      "python_quest_game_snapshot:steam-local-player": "{}",
      "python-quest:certificate-name:steam-local-player": "Lia",
      cyber_sim_view_mode: "soc",
      theme: "dark",
      "pythonquest.pomodoro.sessions": "[]",
      outra_chave: "x",
    };
    const storage = makeStorage({ ...kept, "python_quest_intro_seen_py-01": "true" });

    clearLocalProgress(storage);

    expect(Object.fromEntries(storage.data)).toEqual(kept);
  });

  it("reconhece só as chaves de progresso", () => {
    expect(isLocalProgressKey("python_quest_intro_seen_ds-01")).toBe(true);
    expect(isLocalProgressKey("python_quest_lang")).toBe(false);
    expect(isLocalProgressKey("git_sim_intro_seen_extra")).toBe(false);
  });
});
