/**
 * A rede de serviço do mapa só liga setores que dependem um do outro de verdade,
 * e o estado de cada ligação e de cada luz segue o progresso real.
 */
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import cityMap from "../../client/src/lib/cityMap.json";
import { WORLDS } from "../../client/src/lib/challenges";
import { getAccessiblePrerequisite, getLinkState, getMarkerState, getSignalState, type LinkKind } from "../../client/src/lib/cityNetwork";
import { getSectorPlan } from "../../client/src/lib/progression/plans";
import { getSectorStatus } from "../../client/src/lib/progression/rules";

const sectors = cityMap.sectors as Record<string, { marker: number[]; signals: unknown[] } | undefined>;
const links = cityMap.links.map((link) => ({ ...link, kind: link.kind as LinkKind }));

describe("rede de serviço do mapa", () => {
  it("cada ligação de dependência é um setor abrindo o outro", () => {
    const dependencies = links.filter((link) => link.kind === "dependency");
    for (const link of dependencies) {
      expect(getSectorPlan(link.to)?.unlock).toEqual({ kind: "milestone", worldId: link.from });
    }
    const openedByMilestone = WORLDS.filter((world) => getSectorPlan(world.id)?.unlock.kind === "milestone");
    expect(dependencies).toHaveLength(openedByMilestone.length);
  });

  it("toda ligação liga setores que existem e tem traçado", () => {
    const ids = new Set(WORLDS.map((world) => world.id));
    for (const link of links) {
      expect(ids.has(link.from) && ids.has(link.to)).toBe(true);
      expect(link.runs.some((run) => !run.hidden)).toBe(true);
    }
  });

  it("os extremos de cada rota coincidem com os marcadores, mesmo em trechos compartilhados", () => {
    for (const { from, to, runs } of links) {
      // svg_path exporta pares de pixels absolutos (M e L). Os nós usam percentuais.
      const points = runs.flatMap(({ d }) => d.slice(1).split(" L"));
      for (const [id, point] of [[from, points[0]], [to, points.at(-1)]] as const) {
        const [x, y] = point!.split(" ").map(Number);
        const [mx, my] = sectors[id]!.marker;
        // O JSON arredonda a posição do marcador para 0,01% e o SVG para 0,1 px.
        expect(Math.abs(x - mx * cityMap.width / 100), id).toBeLessThan(0.25);
        expect(Math.abs(y - my * cityMap.height / 100), id).toBeLessThan(0.25);
      }
    }
  });

  it("todo setor tem um nó e ao menos uma luz de sinalização", () => {
    for (const world of WORLDS) {
      expect(sectors[world.id]?.marker).toHaveLength(2);
      expect(sectors[world.id]?.signals.length).toBeGreaterThan(0);
    }
  });

  it("a projeção mantém cada marcador dentro do mapa e gera uma vista e uma máscara por setor", () => {
    const folder = resolve(import.meta.dirname, "../../client/public/assets/images/map");
    const layouts = Object.values(cityMap.sectors);
    expect(new Set(layouts.map((sector) => sector.detail)).size).toBe(WORLDS.length);
    for (const { marker, detail, mask } of layouts) {
      for (const coordinate of marker) {
        expect(coordinate).toBeGreaterThan(0);
        expect(coordinate).toBeLessThan(100);
      }
      for (const file of [detail, mask]) {
        expect(existsSync(resolve(folder, file)), file).toBe(true);
      }
    }
  });

  it("no começo, só as ligações que saem dos setores abertos aparecem cortadas", () => {
    const empty = { challengeProgress: {}, bossProgress: {} };
    const states = Object.fromEntries(
      links.map((link) => [
        `${link.from}>${link.to}`,
        getLinkState(link.kind, getSectorStatus(link.from, empty), getSectorStatus(link.to, empty)),
      ]),
    );
    expect(states["vila-variaveis>vale-condicoes"]).toBe("interrupted");
    expect(states["refinaria-dados>sala-comando-visual"]).toBe("interrupted");
    const others = Object.entries(states).filter(
      ([key]) => key !== "vila-variaveis>vale-condicoes" && key !== "refinaria-dados>sala-comando-visual",
    );
    expect(others.every(([, state]) => state === "unknown")).toBe(true);
  });

  it("orienta até o pré-requisito jogável, sem confundir a pista do Bunker com uma trava", () => {
    const initial = (id: string) => id === "vila-variaveis" || id === "refinaria-dados";
    expect(getAccessiblePrerequisite("ninho-listas", initial)).toBe("vila-variaveis");
    expect(getAccessiblePrerequisite("ninho-listas", id => id === "vale-condicoes")).toBe("vale-condicoes");
    expect(getAccessiblePrerequisite("oraculo-generativo", initial)).toBe("refinaria-dados");
    expect(getAccessiblePrerequisite("refinaria-dados", initial)).toBeUndefined();
    expect(getAccessiblePrerequisite("oraculo-generativo", () => false)).toBeUndefined();
  });

  it("estado de uma ligação", () => {
    expect(getLinkState("dependency", "locked", "locked")).toBe("unknown");
    expect(getLinkState("dependency", "available", "locked")).toBe("interrupted");
    expect(getLinkState("dependency", "in-progress", "locked")).toBe("interrupted");
    expect(getLinkState("dependency", "restored", "available")).toBe("available");
    expect(getLinkState("dependency", "restored", "in-progress")).toBe("available");
    expect(getLinkState("dependency", "restored", "restored")).toBe("restored");
    // Setor do jogo completo na demo: a dependência não abriu o destino.
    expect(getLinkState("dependency", "restored", "locked")).toBe("interrupted");
    // Pista descoberta: fica à vista mesmo com o destino fechado.
    expect(getLinkState("lead", "restored", "locked")).toBe("available");
  });

  it("luzes de sinalização", () => {
    expect(getSignalState("mast", "locked")).toBe("off");
    expect(getSignalState("mast", "available")).toBe("fault");
    expect(getSignalState("mast", "in-progress")).toBe("fault");
    expect(getSignalState("mast", "restored")).toBe("operational");
    expect(getSignalState("lockdown", "locked")).toBe("fault");
    expect(getSignalState("lockdown", "in-progress")).toBe("fault");
    expect(getSignalState("lockdown", "restored")).toBe("operational");
  });

  it("placa do setor: bloqueado só quando a origem já está aberta", () => {
    expect(getMarkerState("restored", "restored")).toBe("restored");
    expect(getMarkerState("in-progress", "restored")).toBe("in-progress");
    expect(getMarkerState("available")).toBe("available");
    expect(getMarkerState("locked", "in-progress")).toBe("blocked");
    expect(getMarkerState("locked", "restored")).toBe("blocked");
    // Setor aberto desde o início, fechado só na demo: sem origem, bloqueado.
    expect(getMarkerState("locked")).toBe("blocked");
    expect(getMarkerState("locked", "locked")).toBe("unknown");
  });
});
