import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import cityMap from "@/lib/cityMap.json";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  LINK_STATES,
  MARKER_LABELS,
  MARKER_STATES,
  getLinkState,
  getSignalState,
  type LinkKind,
  type MarkerState,
  type SignalKind,
} from "@/lib/cityNetwork";
import type { SectorStatus } from "@/lib/progression/types";
import "./CityMap.css";

/**
 * Mapa 3D da cidade, pré-renderizado no Blender (scripts/build_city_map.py).
 *
 * Camadas, de baixo para cima: a cidade comprometida; a cidade acesa recortada
 * pela máscara de cada setor, com brilho proporcional ao progresso; neblina
 * sobre os setores fechados; a rede de serviço que liga um setor ao que ele
 * abre; as luzes de sinalização dos marcos; e a placa de cada setor.
 *
 * A imagem cobre a área disponível (o "palco" corta as bordas, nunca deforma);
 * os nós ficam na faixa central. No celular a janela rola na horizontal.
 */
const MAP_BASE = "/assets/images/map/";
/** A torre de AURORA fica visível desde o início: é o destino da campanha. */
const ALWAYS_VISIBLE = "oraculo-generativo";

type SectorLayout = {
  region: string;
  detail: string;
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

export function sectorDetail(id: string) {
  const detail = LAYOUT[id]?.detail;
  return detail ? MAP_BASE + detail : undefined;
}

let mapPreload: Promise<void> | null = null;
/** Guardar as imagens mantém a cópia decodificada em memória até o mapa abrir. */
const preloadedLayers: HTMLImageElement[] = [];

/**
 * Baixa e decodifica as camadas do mapa antes de ele abrir. Sem isso, o palco
 * fica preto enquanto as duas imagens de 2880×1620 e as máscaras chegam.
 */
export function preloadCityMap(): Promise<void> {
  if (!mapPreload) {
    const masks = Object.values(LAYOUT).flatMap((layout) => (layout ? [layout.mask] : []));
    mapPreload = Promise.all(
      [cityMap.dark, cityMap.lit, ...masks].map((file) => {
        const image = new Image();
        image.src = MAP_BASE + file;
        preloadedLayers.push(image);
        return image.decode().catch(() => undefined);
      })
    ).then(() => undefined);
  }
  return mapPreload;
}

/**
 * Lado da placa em relação ao nó, escolhido à mão para não cobrir o marco do
 * setor nem a placa vizinha. As instalações do Core ficam acima da via central;
 * com o nome aberto, descem para baixo dela e não tampam as vizinhas. A torre
 * fica abaixo, no pátio do planalto.
 */
type PlateSide = "n" | "s" | "e" | "w";
const PLATE_SIDE: Partial<Record<string, PlateSide>> = {
  "vila-variaveis": "e",
  "vale-condicoes": "w",
  "ninho-listas": "n",
  "montanha-loops": "w",
  "floresta-funcoes": "w",
  "cripta-dicionarios": "s",
  "fortaleza-oop": "e",
  "bunker-excecoes": "e",
  "oraculo-generativo": "s",
};
const CORE_EXPANDED_SIDE: Partial<Record<string, PlateSide>> = {
  "refinaria-dados": "e",
  "sintetizador-linguagem": "n",
};
/**
 * Poste mais alto para o nó mais próximo do vizinho na via do Core: as duas
 * placas ficam em alturas diferentes, como a sinalização de um pátio.
 */
const TALL_STEM: Partial<Record<string, string>> = {
  "sintetizador-linguagem": "3.65em",
};

export type MapSector = {
  id: string;
  title: string;
  /** Código da placa: S-01 na superfície, C-01 no Core. */
  code: string;
  status: SectorStatus;
  started: boolean;
  /** Estado da placa (cityNetwork.getMarkerState). */
  state: MarkerState;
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
  /** Próxima investigação: a placa invertida, sempre com o nome à vista. */
  currentId?: string;
  onSelect: (sectorId: string) => void;
  /** Em telas largas o mapa ocupa a altura do pai em vez de ficar em 16:9. */
  fill?: boolean;
  className?: string;
  /** Placas fixas sobre o mapa (cabeçalho, rádio). */
  children?: ReactNode;
};

const LEGEND = {
  pt: {
    title: "Legenda do mapa",
    sectors: "Setores",
    grid: "Rede",
    signals: "Sinais",
    restored: "Restaurada",
    available: "Disponível",
    interrupted: "Interrompida",
    unknown: "Desconhecida",
    operational: "Em operação",
    fault: "Falha ou bloqueio",
    next: "Próxima investigação",
    start: "Comece aqui",
    resume: "Continue aqui",
  },
  en: {
    title: "Map legend",
    sectors: "Sectors",
    grid: "Grid",
    signals: "Signals",
    restored: "Restored",
    available: "Available",
    interrupted: "Interrupted",
    unknown: "Unknown",
    operational: "Operating",
    fault: "Fault or lockdown",
    next: "Next investigation",
    start: "Start here",
    resume: "Continue here",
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

/** Neblina sobre setores fechados: mais densa onde ainda não há pista. */
const FOG: Partial<Record<MarkerState, string>> = {
  blocked: "bg-[#091321]/[0.07]",
  unknown: "bg-[#091321]/[0.14]",
};

/**
 * Símbolos das placas, desenhados na grade de 12 px como a sinalização de uma
 * planta industrial: quadrado cheio (restaurado), seta (disponível), meio
 * preenchido (em investigação), cadeado (bloqueado) e moldura tracejada
 * (desconhecido).
 */
export function StateGlyph({ state, className }: { state: MarkerState; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" className={className ?? "city-glyph"}>
      {state === "restored" && (
        <>
          <rect x="1" y="1" width="10" height="10" fill="currentColor" />
          <path d="M3.4 6.1 5.2 7.9 8.7 4.1" fill="none" stroke="var(--city-glyph-cut, #111716)" strokeWidth="1.6" />
        </>
      )}
      {state === "available" && (
        <>
          <rect x="1.5" y="1.5" width="9" height="9" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <path d="M4.8 3.6 7.8 6 4.8 8.4Z" fill="currentColor" />
        </>
      )}
      {state === "in-progress" && (
        <>
          <rect x="1.5" y="1.5" width="9" height="9" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <rect x="1.5" y="6" width="9" height="4.5" fill="currentColor" />
        </>
      )}
      {state === "blocked" && (
        <>
          <path d="M4 5.6V4.2a2 2 0 0 1 4 0v1.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <rect x="2.2" y="5.6" width="7.6" height="5.4" fill="currentColor" />
        </>
      )}
      {state === "unknown" && (
        <>
          <rect
            x="1.5"
            y="1.5"
            width="9"
            height="9"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeDasharray="2.2 1.6"
          />
          <path d="M3.6 8.4 8.4 3.6" stroke="currentColor" strokeWidth="1.2" />
        </>
      )}
    </svg>
  );
}

function Lamp({ state, at, delay }: { state: "operational" | "fault"; at?: number[]; delay?: number }) {
  return (
    <span
      aria-hidden="true"
      className={`city-lamp city-lamp--${state}`}
      style={at ? { left: `${at[0]}%`, top: `${at[1]}%`, animationDelay: `${delay ?? 0}s` } : { left: "50%", top: "50%" }}
    />
  );
}

export function CityMap({
  id,
  coreId,
  label,
  sectors,
  selectedId,
  currentId,
  onSelect,
  fill = false,
  className = "",
  children,
}: Props) {
  const { lang } = useLanguage();
  const legend = LEGEND[lang];
  const [coreLeft, coreTop, coreRight, coreBottom] = cityMap.coreArea;
  const statusById = new Map(sectors.map((sector) => [sector.id, sector.status]));
  const selectedLayout = LAYOUT[selectedId];
  const viewport = useRef<HTMLDivElement>(null);

  // Na tela de toque o mapa é mais largo que a janela. Começa na investigação ativa.
  useEffect(() => {
    const el = viewport.current;
    if (!el || !selectedLayout) return;
    const center = () => {
      if (getComputedStyle(el).overflowX === "auto") {
        el.scrollLeft = (selectedLayout.marker[0] / 100) * el.scrollWidth - el.clientWidth / 2;
      } else {
        el.scrollLeft = 0;
      }
    };
    const resize = new ResizeObserver(center);
    resize.observe(el);
    return () => resize.disconnect();
  }, [selectedLayout]);

  return (
    <div className={`city-map min-w-0 ${className}`}>
      {children}
      <div
        id={id}
        ref={viewport}
        className={`city-viewport relative isolate select-none overflow-hidden bg-[#0b0d0d] ${fill ? "city-viewport--fill" : ""}`}
      >
        <div className="city-stage">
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
            const fog = FOG[sector.state];
            if (!layout || !fog || sector.id === ALWAYS_VISIBLE) return null;
            return (
              <div
                key={"fog-" + sector.id}
                aria-hidden="true"
                className={`absolute inset-0 ${fog}`}
                style={maskStyle(layout.mask)}
              />
            );
          })}
          {cityMap.vents.map(({ at, scale }, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="city-steam"
              style={{ left: `${at[0]}%`, top: `${at[1]}%`, width: `${scale * 4}%`, animationDelay: `${-i * 1.9}s` }}
            />
          ))}
          {selectedLayout && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[#ffcb75]/[0.045]"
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
                      <rect x="-10" y="-10" width="20" height="20" />
                      <path d="M-4.5 -4.5 L4.5 4.5 M-4.5 4.5 L4.5 -4.5" />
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

          {/* Extensão do alvo das placas sobre os prédios, sem duplicar a ordem de tabulação. */}
          <div className="absolute inset-0" aria-hidden="true">
            {sectors.map(({ id }) => {
              const layout = LAYOUT[id];
              if (!layout) return null;
              const [x, y] = layout.center;
              return (
                <div
                  key={id}
                  data-building={id}
                  className={`city-building city-building--${layout.region}`}
                  style={{ left: `${x}%`, top: `${y}%` }}
                  onClick={() => onSelect(id)}
                />
              );
            })}
          </div>
          <ol aria-label={label} className="pointer-events-none absolute inset-0">
            {sectors.map((sector) => {
              const layout = LAYOUT[sector.id];
              if (!layout) return null;
              const [x, y] = layout.marker;
              const selected = sector.id === selectedId;
              const next = sector.id === currentId;
              const cue = next && layout.region === "surface"
                ? (sector.started ? legend.resume : sector.code === "S-01" ? legend.start : legend.next)
                : undefined;
              // As instalações do Core ficam próximas: placa só com o código, e o
              // nome aparece com foco, hover ou seleção. O mesmo vale para setores
              // desconhecidos; a torre de AURORA mostra sempre o nome.
              const compact =
                !next && !selected && sector.id !== ALWAYS_VISIBLE && (layout.region === "core" || sector.state === "unknown");
              const coreFacility = layout.region === "core" && sector.id !== ALWAYS_VISIBLE;
              const side =
                coreFacility && (next || selected)
                  ? (CORE_EXPANDED_SIDE[sector.id] ?? "s")
                  : (PLATE_SIDE[sector.id] ?? "n");
              return (
                <li
                  key={sector.id}
                  data-sector={sector.id}
                  data-region={layout.region}
                  className={`city-marker city-marker--${side} ${selected ? "z-20" : next ? "z-[15]" : "z-10"} focus-within:z-30 hover:z-30`}
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  <button
                    type="button"
                    aria-pressed={selected}
                    aria-current={next ? "step" : undefined}
                    aria-controls="map-sector-panel"
                    aria-label={[cue, sector.code, sector.title, MARKER_LABELS[lang][sector.state], sector.statusLabel].filter(Boolean).join(". ")}
                    onClick={() => onSelect(sector.id)}
                    style={TALL_STEM[sector.id] ? ({ "--stem": TALL_STEM[sector.id] } as CSSProperties) : undefined}
                    className={`city-marker__button city-marker--${sector.state} ${next ? "city-marker--next" : ""} ${
                      compact ? "city-marker--compact" : ""
                    }`}
                  >
                    <span aria-hidden="true" className="city-marker__node" />
                    <span aria-hidden="true" className="city-marker__stem" />
                    <span aria-hidden="true" className={`city-plate ${selected ? "city-plate--selected" : ""}`}>
                      {next && (
                        <span className="city-plate__brackets">
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                      )}
                      {cue && <span className="city-plate__cue">{cue}</span>}
                      <StateGlyph state={sector.state} />
                      <span className="city-plate__code">{sector.code}</span>
                      <span className="city-plate__name">{sector.title}</span>
                      {sector.state === "in-progress" && (
                        <span className="city-plate__progress" style={{ width: `${Math.round(sector.progress * 100)}%` }} />
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <p className="bg-[#0c1010] py-1 text-center text-xs text-[#aeb7b2] sm:hidden">
        {lang === "en" ? "Swipe to explore · Tap a building" : "Deslize para explorar · Toque em um prédio"}
      </p>
      <details className="city-legend">
        <summary>{legend.title}</summary>
        <p className="city-legend__row">
          <span className="city-legend__label">{legend.sectors}</span>
          <span className="city-legend__item">
            <span className="city-legend__next" aria-hidden="true" />
            {legend.next}
          </span>
          {MARKER_STATES.map((state) => (
            <span key={state} className={`city-legend__item city-legend__state--${state}`}>
              <StateGlyph state={state} />
              {MARKER_LABELS[lang][state]}
            </span>
          ))}
        </p>
        <p className="city-legend__row">
          <span className="city-legend__label">{legend.grid}</span>
          {LINK_STATES.map((state) => (
            <span key={state} className="city-legend__item">
              <svg aria-hidden="true" width="22" height="6" className={`city-link city-link--${state}`}>
                <path d="M1 3 L21 3" />
              </svg>
              {legend[state]}
            </span>
          ))}
        </p>
        <p className="city-legend__row">
          <span className="city-legend__label">{legend.signals}</span>
          <span className="city-legend__item">
            <span className="relative inline-block size-2">
              <Lamp state="operational" />
            </span>
            {legend.operational}
          </span>
          <span className="city-legend__item">
            <span className="relative inline-block size-2">
              <Lamp state="fault" />
            </span>
            {legend.fault}
          </span>
        </p>
      </details>
    </div>
  );
}
