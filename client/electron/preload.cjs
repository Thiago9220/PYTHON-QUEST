const { contextBridge, ipcRenderer } = require("electron");

// Lido de forma síncrona: a página precisa das preferências salvas no disco antes
// do primeiro script rodar (veja client/src/lib/desktopSettings.ts).
let desktopBoot = null;
try {
  desktopBoot = ipcRenderer.sendSync("steam:get-desktop-boot") ?? null;
} catch {
  desktopBoot = null;
}

contextBridge.exposeInMainWorld("steamBridge", {
  isSteamDesktop: true,
  getPlayerProfile: () => ipcRenderer.invoke("steam:get-profile"),
  loadSaveData: () => ipcRenderer.invoke("steam:load-save"),
  writeSaveData: (data) => ipcRenderer.invoke("steam:write-save", data),
  unlockAchievement: (achievementId) =>
    ipcRenderer.invoke("steam:unlock-achievement", achievementId),
  toggleFullscreen: () => ipcRenderer.invoke("steam:toggle-fullscreen"),
  quitGame: () => ipcRenderer.invoke("steam:quit"),
  desktopBoot,
  writeDesktopSettings: (settings) => ipcRenderer.send("steam:write-desktop-settings", settings),
});
