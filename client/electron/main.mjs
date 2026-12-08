/**
 * PYTHON-QUEST — Electron Main Process (Steam / Desktop)
 * Executa o jogo em janela nativa com suporte a Tela Cheia (F11),
 * protocolo próprio app://python-quest (corrige caminhos absolutos /assets e
 * /avatars e mantém a mesma origem a cada abertura), salvamento em arquivo local
 * (%APPDATA%/python-quest/steam_save.json) compatível com Steam Auto-Cloud e
 * hook pronto para Steamworks SDK.
 */

import { app, BrowserWindow, ipcMain, protocol, shell } from "electron";
import path from "node:path";
import fs from "node:fs";
import os from "node:os";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow = null;
let steamClient = null;

// Endereço fixo do jogo empacotado. O servidor HTTP antigo escolhia uma porta
// nova a cada abertura, e cada porta é uma origem diferente para o Chromium:
// o localStorage (idioma, tutoriais vistos, curso de Redes...) voltava ao zero.
const APP_SCHEME = "app";
const APP_HOST = "python-quest";
const APP_ORIGIN = `${APP_SCHEME}://${APP_HOST}`;

// Tem de ser registrado antes do app ficar pronto. "standard" dá ao esquema uma
// origem própria (localStorage, caminhos absolutos como /assets); "secure" o trata
// como https; supportFetchAPI e corsEnabled deixam o Worker do Pyodide buscar o
// .wasm e os pacotes .whl.
protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);

function resolveLocalSteamAppId() {
  if (process.env.STEAM_APP_ID) {
    const parsed = Number.parseInt(process.env.STEAM_APP_ID, 10);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  const candidates = [
    path.join(path.dirname(process.execPath), "steam_appid.txt"),
    path.join(process.resourcesPath || "", "steam_appid.txt"),
    path.join(__dirname, "..", "steam_appid.txt"),
    path.join(process.cwd(), "steam_appid.txt"),
  ];
  for (const file of candidates) {
    try {
      if (file && fs.existsSync(file)) {
        const parsed = Number.parseInt(fs.readFileSync(file, "utf-8").trim(), 10);
        if (Number.isFinite(parsed) && parsed > 0) return parsed;
      }
    } catch {
      // ignore invalid steam_appid.txt
    }
  }
  return undefined;
}

function initSteamworks() {
  if (steamClient) return steamClient;
  try {
    const steamworks = require("steamworks.js");
    const appId = resolveLocalSteamAppId();
    steamClient = appId ? steamworks.init(appId) : steamworks.init();
    try {
      steamworks.electronEnableSteamOverlay();
    } catch (overlayErr) {
      console.warn("[Steamworks] Overlay unavailable:", overlayErr?.message || overlayErr);
    }
    console.log(
      `[Steamworks] Connected as "${steamClient.localplayer.getName()}" (${steamClient.localplayer
        .getSteamId()
        .steamId64.toString()})`
    );
    return steamClient;
  } catch (err) {
    console.info(
      `[Steamworks] Running in standalone offline mode (${err?.message || "Steam client not active"})`
    );
    steamClient = null;
    return null;
  }
}

initSteamworks();

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".wasm": "application/wasm",
  ".whl": "application/zip",
  ".zip": "application/zip",
};

function registerAppProtocol(distDir) {
  protocol.handle(APP_SCHEME, async (request) => {
    try {
      const parsedUrl = new URL(request.url);
      if (parsedUrl.host !== APP_HOST) {
        return new Response("Not Found", { status: 404 });
      }

      let safePath = decodeURIComponent(parsedUrl.pathname);
      if (safePath === "/") safePath = "/index.html";

      let filePath = path.join(distDir, safePath);
      // Previne directory traversal
      if (!filePath.startsWith(distDir)) {
        return new Response("Forbidden", { status: 403 });
      }

      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(distDir, "index.html");
      }

      const ext = path.extname(filePath).toLowerCase();
      const body = await fs.promises.readFile(filePath);
      return new Response(body, {
        headers: {
          "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
          "Cache-Control": "no-cache",
        },
      });
    } catch {
      return new Response("Internal Server Error", { status: 500 });
    }
  });
}

function getSaveFilePath() {
  const userDataDir = app.getPath("userData");
  return path.join(userDataDir, "steam_save.json");
}

// Preferências que a página guarda no localStorage (idioma, volume, tutoriais
// vistos, curso de Redes...) ficam neste campo do steam_save.json, para irem à
// Steam Cloud junto com o progresso. O resto do arquivo é o snapshot do jogo.
const DESKTOP_SETTINGS_FIELD = "desktopSettings";
let desktopSettingsCache; // undefined = ainda não lido do disco

function readSaveFile() {
  const filePath = getSaveFilePath();
  if (!fs.existsSync(filePath)) return null;
  const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
}

function writeSaveFile(data) {
  const filePath = getSaveFilePath();
  const tmpPath = `${filePath}.tmp`;
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tmpPath, filePath);
}

/** Só pares texto → texto, como no localStorage. */
function sanitizeDesktopSettings(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const clean = {};
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === "string") clean[key] = item;
  }
  return clean;
}

function getDesktopSettings() {
  if (desktopSettingsCache === undefined) {
    try {
      desktopSettingsCache = sanitizeDesktopSettings(readSaveFile()?.[DESKTOP_SETTINGS_FIELD]);
    } catch (err) {
      console.error("Erro ao ler preferências do save local:", err);
      desktopSettingsCache = null;
    }
  }
  return desktopSettingsCache;
}

/** Idioma do jogo na Steam ("brazilian", "english"...), ou null fora dela. */
function getSteamLanguage() {
  try {
    return steamClient?.apps?.currentGameLanguage?.() || null;
  } catch {
    return null;
  }
}

function getAppIconPath() {
  const candidates = [
    path.join(__dirname, "..", "public", "assets", "images", "python-protocol-mark.ico"),
    path.join(__dirname, "..", "dist", "assets", "images", "python-protocol-mark.ico"),
    path.join(__dirname, "..", "public", "assets", "images", "python-protocol-mark.png"),
    path.join(__dirname, "..", "dist", "assets", "images", "python-protocol-mark.png"),
  ];
  return candidates.find((p) => fs.existsSync(p));
}

  async function createWindow() {
    const iconPath = getAppIconPath();
    mainWindow = new BrowserWindow({
      width: 1440,
      height: 900,
      minWidth: 1024,
      minHeight: 700,
      title: "Python Quest — A Ascensão do Scriptweaver",
      icon: iconPath,
      backgroundColor: "#020617",
      autoHideMenuBar: true,
      webPreferences: {
        preload: path.join(__dirname, "preload.cjs"),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      },
    });

    mainWindow.setMenuBarVisibility(false);

    // Nega permissões web desnecessárias (câmera, microfone, geolocalização, notificações)
    mainWindow.webContents.session.setPermissionRequestHandler((_wc, _permission, callback) => {
      callback(false);
    });

    // Prefixo das URLs internas. Comparar o prefixo, e não URL.origin: no Node a
    // origem de um esquema próprio como app:// é sempre "null".
    let allowedPrefix = "";
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
      if (url.startsWith("https://")) {
        void shell.openExternal(url);
      }
      return { action: "deny" };
    });

    mainWindow.webContents.on("will-navigate", (event, url) => {
      if (allowedPrefix && url.startsWith(allowedPrefix)) {
        return;
      }
      event.preventDefault();
      if (url.startsWith("https://")) {
        void shell.openExternal(url);
      }
    });

    const devServerUrl = process.env.VITE_DEV_SERVER_URL;
    if (devServerUrl) {
      const separator = devServerUrl.includes("?") ? "&" : "?";
      const targetUrl = `${devServerUrl}${separator}steam=1`;
      allowedPrefix = `${new URL(targetUrl).origin}/`;
      await mainWindow.loadURL(targetUrl);
    } else {
      allowedPrefix = `${APP_ORIGIN}/`;
      await mainWindow.loadURL(`${APP_ORIGIN}/?steam=1`);
    }

    // Atalho nativo F11 para alternar Tela Cheia e bloqueio de atalhos de navegador
    mainWindow.webContents.on("before-input-event", (event, input) => {
      if (input.type !== "keyDown") return;

      if (input.key === "F11") {
        event.preventDefault();
        mainWindow.setFullScreen(!mainWindow.isFullScreen());
        return;
      }

      if (!devServerUrl) {
        const key = input.key.toLowerCase();
        if (
          input.key === "F5" ||
          ((input.control || input.meta) && (key === "r" || key === "=" || key === "-" || key === "0"))
        ) {
          event.preventDefault();
        }
      }
    });

    // Desativa clique direito padrão do navegador fora de campos editáveis
    mainWindow.webContents.on("context-menu", (event, params) => {
      if (!params.isEditable) {
        event.preventDefault();
      }
    });
  }

  // IPC Handlers para o jogo
  ipcMain.handle("steam:get-profile", async () => {
    if (steamClient) {
      try {
        return {
          id: steamClient.localplayer.getSteamId().steamId64.toString(),
          displayName: steamClient.localplayer.getName() || os.userInfo().username || "Operador Steam",
          avatarEmoji: "/avatars/operator-1.webp",
        };
      } catch (err) {
        console.warn("[Steamworks] Failed to read profile:", err?.message || err);
      }
    }
    const username = os.userInfo().username || "Operador Steam";
    return {
      id: "steam-local-player",
      displayName: username,
      avatarEmoji: "/avatars/operator-1.webp",
    };
  });

  ipcMain.handle("steam:load-save", async () => {
    try {
      const data = readSaveFile();
      if (!data) return null;
      // A página recebe só o snapshot; as preferências vão pelo desktop-boot.
      const { [DESKTOP_SETTINGS_FIELD]: _settings, ...snapshot } = data;
      return Object.keys(snapshot).length > 0 ? snapshot : null;
    } catch (err) {
      console.error("Erro ao carregar save local:", err);
      return null;
    }
  });

  ipcMain.handle("steam:write-save", async (_event, data) => {
    try {
      const settings = getDesktopSettings();
      writeSaveFile(settings ? { ...data, [DESKTOP_SETTINGS_FIELD]: settings } : data);
      return true;
    } catch (err) {
      console.error("Erro ao gravar save local:", err);
      return false;
    }
  });

  // Síncrono: o preload pede isto antes de qualquer script da página rodar, para o
  // localStorage já estar restaurado quando o React e o motor de som iniciarem.
  ipcMain.on("steam:get-desktop-boot", (event) => {
    try {
      event.returnValue = {
        settings: getDesktopSettings(),
        steamLanguage: getSteamLanguage(),
      };
    } catch (err) {
      console.error("Erro ao preparar preferências da página:", err);
      event.returnValue = null;
    }
  });

  ipcMain.on("steam:write-desktop-settings", (_event, settings) => {
    const clean = sanitizeDesktopSettings(settings);
    if (!clean) return;
    try {
      // Se o save estiver ilegível, readSaveFile lança e nada é sobrescrito.
      const current = readSaveFile() ?? {};
      writeSaveFile({ ...current, [DESKTOP_SETTINGS_FIELD]: clean });
      desktopSettingsCache = clean;
    } catch (err) {
      console.error("Erro ao gravar preferências no save local:", err);
    }
  });

  ipcMain.handle("steam:unlock-achievement", async (_event, achievementId) => {
    if (steamClient && typeof achievementId === "string" && achievementId.trim()) {
      try {
        if (!steamClient.achievement.isActivated(achievementId)) {
          const ok = steamClient.achievement.activate(achievementId);
          console.log(`[Steamworks] Achievement activate("${achievementId}") -> ${ok}`);
          return ok;
        }
        return true;
      } catch (err) {
        console.warn(`[Steamworks] Failed to unlock "${achievementId}":`, err?.message || err);
        return false;
      }
    }
    console.log(`[Steamworks] Achievement unlocked (local): ${achievementId}`);
    return true;
  });

  ipcMain.handle("steam:toggle-fullscreen", async () => {
    if (!mainWindow) return false;
    const next = !mainWindow.isFullScreen();
    mainWindow.setFullScreen(next);
    return next;
  });

  ipcMain.handle("steam:quit", async () => {
    app.quit();
  });

  app.whenReady().then(() => {
    if (!process.env.VITE_DEV_SERVER_URL) {
      registerAppProtocol(path.join(__dirname, "..", "dist"));
    }
    void createWindow();

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) void createWindow();
    });
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
