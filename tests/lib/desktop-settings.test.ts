/**
 * Espelho das preferências no save da Steam (client/src/lib/desktopSettings.ts):
 * quais chaves vão para o disco, o disco vence na abertura, cada mudança grava
 * uma vez só (com atraso) e o resto do localStorage não é afetado.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  collectMirroredSettings,
  installSettingsMirror,
  isMirroredKey,
  restoreMirroredSettings,
  type DesktopSettings,
} from "../../client/src/lib/desktopSettings";

/** Classe nova a cada teste: o espelho mexe no protótipo, como no Storage real. */
function makeStorage(initial: DesktopSettings = {}) {
  class FakeStorage {
    data = new Map<string, string>(Object.entries(initial));
    get length() { return this.data.size; }
    key(i: number) { return [...this.data.keys()][i] ?? null; }
    getItem(k: string) { return this.data.get(k) ?? null; }
    setItem(k: string, v: string) { this.data.set(k, String(v)); }
    removeItem(k: string) { this.data.delete(k); }
    clear() { this.data.clear(); }
  }
  return { storage: new FakeStorage(), FakeStorage };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("chaves espelhadas", () => {
  it("leva preferências, tutoriais vistos e curso de Redes", () => {
    for (const key of [
      "python_quest_lang",
      "python_quest_volume",
      "python_quest_screen_shake",
      "python_quest_steam_profile",
      "python_quest_intro_seen_py-01",
      "python_quest_arena_tour_seen:steam-local-player",
      "python-quest:certificate-name:steam-local-player",
      "network_course_progress_v1",
      "git_sim_intro_seen",
      "theme",
    ]) {
      expect(isMirroredKey(key), key).toBe(true);
    }
  });

  it("deixa de fora o snapshot (já tem save próprio), a tela atual e o modo dev", () => {
    for (const key of [
      "python_quest_game_snapshot:steam-local-player",
      "python_quest_current_view",
      "python_quest_dev_mode",
      "sb-abc-auth-token",
    ]) {
      expect(isMirroredKey(key), key).toBe(false);
    }
  });

  it("coleta só as chaves espelhadas", () => {
    const { storage } = makeStorage({
      python_quest_lang: "en",
      python_quest_current_view: "{}",
      other: "x",
    });
    expect(collectMirroredSettings(storage)).toEqual({ python_quest_lang: "en" });
  });
});

describe("abertura", () => {
  it("o disco vence e chaves só locais continuam", () => {
    const { storage } = makeStorage({ python_quest_lang: "pt", git_sim_intro_seen: "true" });
    restoreMirroredSettings(storage, {
      python_quest_lang: "en",
      python_quest_volume: "0.8",
      python_quest_current_view: "ignorada",
    });
    expect(storage.getItem("python_quest_lang")).toBe("en");
    expect(storage.getItem("python_quest_volume")).toBe("0.8");
    expect(storage.getItem("git_sim_intro_seen")).toBe("true");
    expect(storage.getItem("python_quest_current_view")).toBeNull();
  });

  it("grava na hora se o disco não tem o que está no localStorage", () => {
    const { storage } = makeStorage({ python_quest_lang: "en" });
    const write = vi.fn();
    installSettingsMirror(storage, write, null);
    expect(write).toHaveBeenCalledWith({ python_quest_lang: "en" });
  });

  it("não grava se o disco já está igual", () => {
    const { storage } = makeStorage({ python_quest_lang: "en", theme: "dark" });
    const write = vi.fn();
    installSettingsMirror(storage, write, { theme: "dark", python_quest_lang: "en" });
    expect(write).not.toHaveBeenCalled();
  });
});

describe("mudanças", () => {
  it("agrupa várias mudanças numa gravação só", () => {
    const { storage } = makeStorage();
    const write = vi.fn();
    installSettingsMirror(storage, write, {});
    storage.setItem("python_quest_volume", "0.4");
    storage.setItem("python_quest_volume", "0.5");
    storage.setItem("python_quest_lang", "en");
    expect(write).not.toHaveBeenCalled();
    vi.advanceTimersByTime(300);
    expect(write).toHaveBeenCalledTimes(1);
    expect(write).toHaveBeenCalledWith({ python_quest_volume: "0.5", python_quest_lang: "en" });
  });

  it("remover uma chave espelhada também grava", () => {
    const { storage } = makeStorage({ python_quest_notified_worlds_x: "[]" });
    const write = vi.fn();
    installSettingsMirror(storage, write, { python_quest_notified_worlds_x: "[]" });
    storage.removeItem("python_quest_notified_worlds_x");
    vi.advanceTimersByTime(300);
    expect(write).toHaveBeenCalledWith({});
  });

  it("ignora chaves fora do espelho e valores repetidos", () => {
    const { storage } = makeStorage({ python_quest_lang: "en" });
    const write = vi.fn();
    installSettingsMirror(storage, write, { python_quest_lang: "en" });
    storage.setItem("python_quest_current_view", '{"name":"mainmenu"}');
    storage.setItem("python_quest_lang", "en");
    vi.advanceTimersByTime(1000);
    expect(write).not.toHaveBeenCalled();
  });

  it("flush grava o pendente sem esperar o atraso", () => {
    const { storage } = makeStorage();
    const write = vi.fn();
    const flush = installSettingsMirror(storage, write, {});
    storage.setItem("python_quest_lang", "en");
    flush();
    expect(write).toHaveBeenCalledWith({ python_quest_lang: "en" });
    vi.advanceTimersByTime(1000);
    expect(write).toHaveBeenCalledTimes(1);
  });

  it("outro objeto do mesmo tipo (ex.: sessionStorage) não dispara gravação", () => {
    const { storage, FakeStorage } = makeStorage();
    const write = vi.fn();
    installSettingsMirror(storage, write, {});
    const other = new FakeStorage();
    other.setItem("python_quest_lang", "en");
    vi.advanceTimersByTime(1000);
    expect(other.getItem("python_quest_lang")).toBe("en");
    expect(write).not.toHaveBeenCalled();
  });
});
