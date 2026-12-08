// Primeiro import de main.tsx: na versão Steam, devolve ao localStorage as
// preferências salvas no disco antes de qualquer módulo lê-las (o volume, por
// exemplo, é lido quando sounds.ts carrega). Veja desktopSettings.ts.
import { initDesktopSettings } from "./desktopSettings";

initDesktopSettings();
