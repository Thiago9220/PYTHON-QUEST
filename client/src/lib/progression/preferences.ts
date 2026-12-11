/**
 * Preferências de progressão: modo de jogo e exibição de XP e nível. Ficam no
 * localStorage como as outras configurações (o prefixo python_quest_ já vai
 * para o save da Steam pelo espelho de desktopSettings.ts).
 */
import { useSyncExternalStore } from "react";
import type { PlayMode } from "./types";

export const PLAY_MODE_KEY = "python_quest_play_mode";
export const SHOW_XP_KEY = "python_quest_show_xp";

export const PLAY_MODES: PlayMode[] = ["story", "learning", "explore"];

const listeners = new Set<() => void>();

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Sem storage, a preferência vale só nesta sessão.
  }
  listeners.forEach((listener) => listener());
}

export function getPlayMode(): PlayMode {
  const value = read(PLAY_MODE_KEY);
  return PLAY_MODES.includes(value as PlayMode) ? (value as PlayMode) : "learning";
}

export function setPlayMode(mode: PlayMode) {
  write(PLAY_MODE_KEY, mode);
}

/** XP e nível aparecem por padrão, com pouco destaque; dá para esconder. */
export function getShowXp(): boolean {
  return read(SHOW_XP_KEY) !== "false";
}

export function setShowXp(show: boolean) {
  write(SHOW_XP_KEY, String(show));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === PLAY_MODE_KEY || event.key === SHOW_XP_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function usePlayMode(): PlayMode {
  return useSyncExternalStore(subscribe, getPlayMode, () => "learning" as PlayMode);
}

export function useShowXp(): boolean {
  return useSyncExternalStore(subscribe, getShowXp, () => true);
}
