import type { CSSProperties } from "react";
import { Lock } from "lucide-react";
import cityMap from "@/lib/cityMap.json";
import type { SectorStatus } from "@/lib/progression/types";

/**
 * Mapa 3D da cidade, pré-renderizado no Blender (scripts/build_city_map.py).
 *
 * Camadas: a cidade apagada; por cima, a cidade acesa recortada pela máscara de
 * cada setor, com brilho proporcional ao progresso; neblina sobre os setores
 * bloqueados; e os marcadores clicáveis.
 */
const MAP_BASE = "/assets/images/map/";
/** A torre de AURORA fica visível desde o início: é o destino da campanha. */
const ALWAYS_VISIBLE = "oraculo-generativo";

type SectorLayout = { region: string; order: number; marker: number[]; center: number[]; mask: string };
const LAYOUT: Record<string, SectorLayout | undefined> = cityMap.sectors;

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

const DOT_TONE: Record<SectorStatus, string> = {
  locked: "border-slate-400 bg-slate-800 text-slate-300",
  available: "border-[#f5e5c5] bg-[#f5e5c5]",
  "in-progress": "border-[#f5e5c5] bg-[#f5e5c5]",
  restored: "border-teal-100 bg-teal-400",
};

export function CityMap({ id, coreId, label, sectors, selectedId, currentId, onSelect }: Props) {
  const [coreLeft, coreTop, coreRight, coreBottom] = cityMap.coreArea;

  return (
    <div
      id={id}
      className="relative isolate aspect-video w-full select-none overflow-hidden rounded-2xl border border-slate-700/80 bg-[#05090f]"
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
            className="absolute inset-0 bg-[#060c14]/65"
            style={maskStyle(layout.mask)}
          />
        );
      })}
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
          // As instalações do Core ficam próximas: marcador menor (alvo de 24 px) e
          // nome só com foco, hover ou seleção.
          const compact = layout.region === "core" && sector.id !== ALWAYS_VISIBLE;
          const dotSize = locked ? (compact ? "size-4" : "size-5") : compact ? "size-3" : "size-3.5";
          const labelVisibility = selected
            ? "block"
            : compact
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
                className={`group relative grid place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5e5c5] ${
                  compact ? "-ml-3 -mt-3 size-6" : "-ml-4 -mt-4 size-8"
                }`}
              >
                {sector.id === currentId && !selected && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-1.5 rounded-full border-2 border-[#f5e5c5] motion-safe:animate-ping"
                  />
                )}
                <span
                  aria-hidden="true"
                  className={`relative grid place-items-center rounded-full border-2 shadow-[0_0_10px_rgba(0,0,0,0.8)] ${dotSize} ${DOT_TONE[sector.status]} ${
                    selected ? "ring-2 ring-white ring-offset-2 ring-offset-[#05090f]" : ""
                  }`}
                >
                  {locked && <Lock className={compact ? "size-2" : "size-2.5"} />}
                </span>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#08111b]/85 px-2 py-0.5 text-xs font-medium ${
                    y < 12 ? "top-full mt-0.5" : "bottom-full mb-0.5"
                  } ${locked ? "text-slate-400" : "text-slate-100"} ${labelVisibility}`}
                >
                  {sector.title}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
