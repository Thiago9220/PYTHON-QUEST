import type { CSSProperties } from "react";
import { Lock } from "lucide-react";
import cityMap from "@/lib/cityMap.json";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  LINK_STATES,
  getLinkState,
  getSignalState,
  type LinkKind,
  type SignalKind,
} from "@/lib/cityNetwork";
import type { SectorStatus } from "@/lib/progression/types";
import "./CityMap.css";

/**
 * Mapa 3D da cidade, pré-renderizado no Blender (scripts/build_city_map.py).
 *
 * Camadas, de baixo para cima: a cidade comprometida; a cidade acesa recortada
 * pela máscara de cada setor, com brilho proporcional ao progresso; neblina
 * sobre os setores bloqueados; a rede de serviço que liga um setor ao que ele
 * abre; as luzes de sinalização dos marcos; e o nó clicável de cada setor.
 */
const MAP_BASE = "/assets/images/map/";
/** A torre de AURORA fica visível desde o início: é o destino da campanha. */
const ALWAYS_VISIBLE = "oraculo-generativo";

type SectorLayout = {
  region: string;
  order: number;
  /** Nó do setor na rede de serviço, em % da imagem. */
  marker: number[];
  center: number[];
  mask: string;
  signals: { kind: SignalKind; at: number[] }[];
};
type LinkLayout = {
  from: string;
  to: string;
  kind: LinkKind;
  /** Ponto da marca de falha, em pixels da imagem. */
  mid: number[];
  /** Trechos do traçado; `hidden` passa atrás de algum prédio. */
  runs: { hidden: boolean; d: string }[];
};
const LAYOUT = cityMap.sectors as Record<string, SectorLayout | undefined>;
const LINKS = cityMap.links as LinkLayout[];

export type MapSector = {
  id: string;
  title: string;
  status: SectorStatus;
  statusLabel: string;
  /** Fração das missões principais concluídas, de 0 a 1. */
  progress: number;
};

type Props = {
  id?: string;
  /** id do retângulo sobre o Core, usado pelo tutorial. */
  coreId?: string;
  label: string;
  sectors: MapSector[];
  selectedId: string;
  currentId: string;
  onSelect: (sectorId: string) => void;
};

const LEGEND = {
  pt: {
    grid: "Rede de serviço",
    signals: "Sinalização",
    restored: "Restaurada",
    available: "Disponível",
    interrupted: "Interrompida",
    unknown: "Desconhecida",
    operational: "Em operação",
    fault: "Falha ou bloqueio",
  },
  en: {
    grid: "Service grid",
    signals: "Signals",
    restored: "Restored",
    available: "Available",
    interrupted: "Interrupted",
    unknown: "Unknown",
    operational: "Operating",
    fault: "Fault or lockdown",
  },
};

function maskStyle(file: string): CSSProperties {
  const url = `url("${MAP_BASE}${file}")`;
  return {
    maskImage: url,
    WebkitMaskImage: url,
    maskSize: "100% 100%",
    WebkitMaskSize: "100% 100%",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
  };
}

/** Quanto da cidade acesa aparece no setor: as luzes voltam conforme as missões. */
function lightLevel({ status, progress }: MapSector) {
  if (status === "restored") return 1;
  if (status === "locked") return 0;
  return 0.12 + 0.6 * progress;
}

/** Nó do setor: grafite bloqueado, tinta na frente de investigação, sódio restaurado. */
const NODE_TONE: Record<SectorStatus, string> = {
  locked: "border-[#8a918d] bg-[#161b1a] text-[#c9ccc4]",
  available: "border-[#e5e6da] bg-[#e5e6da]",
  "in-progress": "border-[#e5e6da] bg-[#e5e6da]",
  restored: "border-[#f3d29b] bg-[#e3a857]",
};

function Lamp({ state, at, delay }: { state: "operational" | "fault"; at?: number[]; delay?: number }) {
  return (
    <span
      aria-hidden="true"
      className={`city-lamp city-lamp--${state}`}
      style={at ? { left: `${at[0]}%`, top: `${at[1]}%`, animationDelay: `${delay ?? 0}s` } : { left: "50%", top: "50%" }}
    />
  );
}

export function CityMap({ id, coreId, label, sectors, selectedId, currentId, onSelect }: Props) {
  const { lang } = useLanguage();
  const legend = LEGEND[lang];
  const [coreLeft, coreTop, coreRight, coreBottom] = cityMap.coreArea;
  const statusById = new Map(sectors.map((sector) => [sector.id, sector.status]));
  const selectedLayout = LAYOUT[selectedId];
  // Com uma instalação do Core aberta no painel, o nome da torre sai da frente.
  const coreFacilitySelected = selectedLayout?.region === "core" && selectedId !== ALWAYS_VISIBLE;

  return (
    <div className="city-map min-w-0">
      <div
        id={id}
        className="relative isolate aspect-video w-full select-none overflow-hidden rounded-sm border border-[#3c443d] bg-[#0b0d0d]"
      >
        <img src={MAP_BASE + cityMap.dark} alt="" draggable={false} className="absolute inset-0 size-full" />
        {sectors.map((sector) => {
          const layout = LAYOUT[sector.id];
          const light = lightLevel(sector);
          if (!layout || light === 0) return null;
          return (
            <img
              key={"lit-" + sector.id}
              src={MAP_BASE + cityMap.lit}
              alt=""
              draggable={false}
              className="absolute inset-0 size-full transition-opacity duration-700"
              style={{ opacity: light, ...maskStyle(layout.mask) }}
            />
          );
        })}
        {sectors.map((sector) => {
          const layout = LAYOUT[sector.id];
          if (!layout || sector.status !== "locked" || sector.id === ALWAYS_VISIBLE) return null;
          return (
            <div
              key={"fog-" + sector.id}
              aria-hidden="true"
              className="absolute inset-0 bg-[#0a0c0c]/50"
              style={maskStyle(layout.mask)}
            />
          );
        })}
        {selectedLayout && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#e5e6da]/[0.07]"
            style={maskStyle(selectedLayout.mask)}
          />
        )}

        <svg
          aria-hidden="true"
          viewBox={`0 0 ${cityMap.width} ${cityMap.height}`}
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 size-full"
        >
          {LINKS.map((link) => {
            const from = statusById.get(link.from);
            const to = statusById.get(link.to);
            if (!from || !to) return null;
            const state = getLinkState(link.kind, from, to);
            return (
              <g key={`${link.from}>${link.to}`} className={`city-link city-link--${state}`}>
                {link.runs.map((run, i) => (
                  <path key={i} d={run.d} className={run.hidden ? "city-link__behind" : undefined} />
                ))}
                {state === "restored" &&
                  link.runs.map((run, i) =>
                    run.hidden ? null : <path key={"flow-" + i} d={run.d} className="city-link__flow" />,
                  )}
                {state === "interrupted" && (
                  <g className="city-link__fault" transform={`translate(${link.mid[0]} ${link.mid[1]})`}>
                    <circle r="11" />
                    <path d="M-5 -5 L5 5 M-5 5 L5 -5" />
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {sectors.flatMap((sector, s) =>
          (LAYOUT[sector.id]?.signals ?? []).map((signal, i) => {
            const state = getSignalState(signal.kind, sector.status);
            if (state === "off") return null;
            // Atraso fixo por torre: as luzes não piscam todas juntas.
            const delay = -(((s * 7 + i * 3) % 10) * 0.32);
            return <Lamp key={`${sector.id}-${i}`} state={state} at={signal.at} delay={delay} />;
          }),
        )}

        {coreId && (
          <div
            id={coreId}
            aria-hidden="true"
            className="pointer-events-none absolute"
            style={{
              left: `${coreLeft}%`,
              top: `${coreTop}%`,
              width: `${coreRight - coreLeft}%`,
              height: `${coreBottom - coreTop}%`,
            }}
          />
        )}

        <ol aria-label={label} className="absolute inset-0">
          {sectors.map((sector) => {
            const layout = LAYOUT[sector.id];
            if (!layout) return null;
            const [x, y] = layout.marker;
            const selected = sector.id === selectedId;
            const locked = sector.status === "locked";
            // As instalações do Core ficam próximas: nó menor (alvo de 24 px) e
            // nome só com foco, hover ou seleção.
            const compact = layout.region === "core" && sector.id !== ALWAYS_VISIBLE;
            const nodeSize = locked ? (compact ? "size-4" : "size-[18px]") : compact ? "size-2.5" : "size-3";
            const labelVisibility = selected
              ? "block"
              : compact || (sector.id === ALWAYS_VISIBLE && coreFacilitySelected)
                ? "hidden group-hover:block group-focus-visible:block"
                : "hidden group-hover:block group-focus-visible:block sm:block";
            return (
              <li
                key={sector.id}
                className={`absolute ${selected ? "z-20" : "z-10 focus-within:z-30 hover:z-30"}`}
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <button
                  type="button"
                  aria-pressed={selected}
                  aria-label={`${sector.title}. ${sector.statusLabel}`}
                  onClick={() => onSelect(sector.id)}
                  className={`group relative grid place-items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e5e6da] ${
                    compact ? "-ml-3 -mt-3 size-6" : "-ml-4 -mt-4 size-8"
                  }`}
                >
                  {sector.id === currentId && !selected && (
                    <span aria-hidden="true" className="city-node__pulse absolute inset-2 border-2 border-[#e5e6da]" />
                  )}
                  <span
                    aria-hidden="true"
                    className={`relative grid place-items-center border shadow-[0_0_0_2px_rgba(8,10,10,0.85)] ${nodeSize} ${NODE_TONE[sector.status]} ${
                      selected ? "outline-2 outline-offset-[3px] outline-[#e5e6da]" : ""
                    }`}
                  >
                    {locked && <Lock className={compact ? "size-2" : "size-2.5"} strokeWidth={2.5} />}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap border border-[#3c443d] bg-[#0c1010]/90 px-1.5 pb-0.5 pt-1 font-['Quest_Archive'] text-[13px] uppercase leading-none tracking-[0.05em] ${
                      y < 12 ? "top-full mt-1" : "bottom-full mb-1"
                    } ${locked ? "text-[#aeb7b2]" : "text-[#e5e6da]"} ${labelVisibility}`}
                  >
                    {sector.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#aeb7b2]">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8a918d]">{legend.grid}</span>
          {LINK_STATES.map((state) => (
            <span key={state} className="inline-flex items-center gap-1.5">
              <svg aria-hidden="true" width="22" height="6" className={`city-link city-link--${state}`}>
                <path d="M1 3 L21 3" />
              </svg>
              {legend[state]}
            </span>
          ))}
        </p>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8a918d]">{legend.signals}</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="relative inline-block size-2">
              <Lamp state="operational" />
            </span>
            {legend.operational}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="relative inline-block size-2">
              <Lamp state="fault" />
            </span>
            {legend.fault}
          </span>
        </p>
      </div>
    </div>
  );
}
