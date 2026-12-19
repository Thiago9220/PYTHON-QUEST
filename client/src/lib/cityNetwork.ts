/**
 * Rede de serviço do mapa da cidade. O traçado vem do Blender
 * (scripts/build_city_map.py → cityMap.json); o estado de cada ligação e de
 * cada luz de sinalização sai só do estado real dos setores.
 */
import { getSectorPlan } from "./progression/plans";
import type { AppLanguage } from "@/contexts/LanguageContext";
import type { SectorStatus } from "@/lib/progression/types";

/** "dependency": o marco do setor de origem abre o destino. "lead": pista narrativa. */
export type LinkKind = "dependency" | "lead";

export type LinkState = "restored" | "available" | "interrupted" | "unknown";

/** "mast": equipamento de um setor. "lockdown": portões de AURORA no Core. */
export type SignalKind = "mast" | "lockdown";

/** Luz de operação, luz de falha (ou de bloqueio) ou equipamento sem energia. */
export type SignalState = "operational" | "fault" | "off";

export const LINK_STATES: readonly LinkState[] = ["restored", "available", "interrupted", "unknown"];

/** Segue apenas os pré-requisitos da campanha até um setor que já dá para jogar. */
export function getAccessiblePrerequisite(id: string, isOpen: (id: string) => boolean) {
  const visited = new Set<string>();
  let unlock = getSectorPlan(id)?.unlock;
  while (unlock?.kind === "milestone" && !visited.has(unlock.worldId)) {
    if (isOpen(unlock.worldId)) return unlock.worldId;
    visited.add(unlock.worldId);
    unlock = getSectorPlan(unlock.worldId)?.unlock;
  }
  return undefined;
}

export function getLinkState(kind: LinkKind, from: SectorStatus, to: SectorStatus): LinkState {
  // Origem ainda fechada: o jogador não sabe para onde essa linha vai.
  if (from === "locked") return "unknown";
  // O problema da origem ainda não foi resolvido: a linha continua cortada.
  if (from !== "restored") return "interrupted";
  // Restaurada só quando as duas pontas foram restauradas.
  if (to === "restored") return "restored";
  // Uma dependência que não abriu o destino (setor do jogo completo na demo)
  // segue cortada; uma pista descoberta fica à vista.
  return kind === "dependency" && to === "locked" ? "interrupted" : "available";
}

export function getSignalState(kind: SignalKind, status: SectorStatus): SignalState {
  if (status === "restored") return "operational";
  // Os portões de AURORA ficam em bloqueio até o Oráculo ser restaurado.
  if (kind === "lockdown") return "fault";
  return status === "locked" ? "off" : "fault";
}

/**
 * Estado da placa de um setor no mapa. Um setor fechado aparece "bloqueado"
 * quando o jogador já pode trabalhar no que o abre, e "desconhecido" quando a
 * origem também está fechada: ainda não há pista do que existe ali.
 */
export type MarkerState = "restored" | "available" | "in-progress" | "blocked" | "unknown";

export const MARKER_STATES: readonly MarkerState[] = ["restored", "available", "in-progress", "blocked", "unknown"];

export function getMarkerState(status: SectorStatus, sourceStatus?: SectorStatus): MarkerState {
  if (status !== "locked") return status;
  return sourceStatus === "locked" ? "unknown" : "blocked";
}

/** Nome genérico de cada estado de placa, o mesmo na legenda e no painel. */
export const MARKER_LABELS: Record<AppLanguage, Record<MarkerState, string>> = {
  pt: {
    restored: "Restaurado",
    available: "Disponível",
    "in-progress": "Em investigação",
    blocked: "Bloqueado",
    unknown: "Desconhecido",
  },
  en: {
    restored: "Restored",
    available: "Available",
    "in-progress": "Under investigation",
    blocked: "Locked",
    unknown: "Unknown",
  },
};
