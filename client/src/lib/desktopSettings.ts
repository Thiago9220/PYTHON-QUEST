/**
 * Espelho das preferências do localStorage no save da Steam (versão desktop).
 *
 * O jogo guarda idioma, volume, tutoriais já vistos, progresso do curso de Redes
 * etc. direto no localStorage. Na versão Steam essas chaves também vão para o
 * steam_save.json (campo desktopSettings), que a Steam Cloud sincroniza:
 * - na abertura, o preload entrega o que está no disco e isso volta ao
 *   localStorage antes de qualquer módulo ler as preferências (desktopBoot.ts é o
 *   primeiro import de main.tsx);
 * - depois, cada setItem/removeItem numa chave espelhada agenda uma gravação.
 *
 * O progresso principal não passa por aqui: ele já tem o próprio save.
 */

export type DesktopSettings = Record<string, string>;

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem" | "clear" | "key" | "length">;

const MIRRORED_KEYS = new Set([
  "theme",
  "cyber_sim_intro",
  "cyber_sim_view_mode",
  "docker_sim_intro_seen",
  "git_sim_intro_seen",
  "network_sim_intro_seen",
  "network_course_progress_v1",
  "pythonquest.pomodoro.sessions",
]);

const MIRRORED_PREFIXES = ["python_quest_", "python-quest:"];

/** Chaves do jogo que não são preferência: o snapshot já tem save próprio; as outras são de sessão ou de desenvolvimento. */
const EXCLUDED_PREFIXES = [
  "python_quest_game_snapshot:",
  "python_quest_current_view",
  "python_quest_dev_mode",
];

const WRITE_DELAY_MS = 300;

export function isMirroredKey(key: string): boolean {
  if (EXCLUDED_PREFIXES.some((prefix) => key.startsWith(prefix))) return false;
  return MIRRORED_KEYS.has(key) || MIRRORED_PREFIXES.some((prefix) => key.startsWith(prefix));
}

export function collectMirroredSettings(storage: StorageLike): DesktopSettings {
  const settings: DesktopSettings = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key === null || !isMirroredKey(key)) continue;
    const value = storage.getItem(key);
    if (value !== null) settings[key] = value;
  }
  return settings;
}

/**
 * Devolve ao localStorage o que veio do disco. O disco vence, porque pode ter
 * chegado pela Steam Cloud de outro PC; chaves que só existem aqui continuam.
 */
export function restoreMirroredSettings(
  storage: StorageLike,
  saved: DesktopSettings | null | undefined
): void {
  if (!saved) return;
  for (const [key, value] of Object.entries(saved)) {
    if (typeof value === "string" && isMirroredKey(key)) storage.setItem(key, value);
  }
}

function serialize(settings: DesktopSettings): string {
  return JSON.stringify(Object.keys(settings).sort().map((key) => [key, settings[key]]));
}

/**
 * Passa a gravar as chaves espelhadas sempre que mudarem. Intercepta no protótipo
 * porque atribuir um método direto na instância do localStorage criaria uma chave
 * chamada "setItem". Grava já na instalação se o disco (`onDisk`) estiver diferente.
 * Devolve `flush`, que grava na hora o que estiver pendente.
 */
export function installSettingsMirror(
  storage: StorageLike,
  write: (settings: DesktopSettings) => void,
  onDisk: DesktopSettings | null,
  delayMs = WRITE_DELAY_MS
): () => void {
  let lastWritten = onDisk ? serialize(onDisk) : null;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const writeIfChanged = () => {
    timer = null;
    const settings = collectMirroredSettings(storage);
    const serialized = serialize(settings);
    if (serialized === lastWritten) return;
    lastWritten = serialized;
    write(settings);
  };

  const schedule = () => {
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(writeIfChanged, delayMs);
  };

  const proto = Object.getPrototypeOf(storage) as StorageLike;
  const { setItem, removeItem, clear } = proto;
  proto.setItem = function (this: StorageLike, key: string, value: string) {
    setItem.call(this, key, value);
    if (this === storage && isMirroredKey(String(key))) schedule();
  };
  proto.removeItem = function (this: StorageLike, key: string) {
    removeItem.call(this, key);
    if (this === storage && isMirroredKey(String(key))) schedule();
  };
  proto.clear = function (this: StorageLike) {
    clear.call(this);
    if (this === storage) schedule();
  };

  writeIfChanged();

  return () => {
    if (timer === null) return;
    clearTimeout(timer);
    writeIfChanged();
  };
}

let flushPending: (() => void) | null = null;

/** Restaura as preferências do disco e liga o espelho. Só age na versão desktop. */
export function initDesktopSettings(): void {
  if (typeof window === "undefined" || flushPending) return;
  const bridge = window.steamBridge;
  if (!bridge?.writeDesktopSettings) return;

  const onDisk = bridge.desktopBoot?.settings ?? null;
  restoreMirroredSettings(window.localStorage, onDisk);
  flushPending = installSettingsMirror(
    window.localStorage,
    (settings) => bridge.writeDesktopSettings?.(settings),
    onDisk
  );
  window.addEventListener("pagehide", () => flushPending?.());
}

/** Grava agora o que estiver esperando o atraso (ex.: antes de fechar o jogo). */
export function flushDesktopSettings(): void {
  flushPending?.();
}
