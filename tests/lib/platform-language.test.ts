/**
 * Idioma inicial (client/src/lib/platform.ts): na Steam vale o idioma do jogo lá;
 * fora dela, o primeiro PT ou EN do sistema; qualquer outro cai em inglês.
 */
import { describe, expect, it } from "vitest";
import { resolvePreferredLanguage } from "../../client/src/lib/platform";

describe("idioma inicial", () => {
  it("segue o idioma da Steam", () => {
    expect(resolvePreferredLanguage("brazilian", [])).toBe("pt");
    expect(resolvePreferredLanguage("portuguese", [])).toBe("pt");
    expect(resolvePreferredLanguage("english", ["pt-BR"])).toBe("en");
  });

  it("idioma da Steam que o jogo não tem vira inglês, mesmo com sistema em PT", () => {
    expect(resolvePreferredLanguage("spanish", ["pt-BR"])).toBe("en");
  });

  it("sem Steam, usa o primeiro PT ou EN do sistema", () => {
    expect(resolvePreferredLanguage(null, ["pt-BR"])).toBe("pt");
    expect(resolvePreferredLanguage(null, ["en-US", "pt-BR"])).toBe("en");
    expect(resolvePreferredLanguage(null, ["es-ES", "pt-PT", "en-US"])).toBe("pt");
  });

  it("sem nenhuma pista, inglês", () => {
    expect(resolvePreferredLanguage(null, ["fr-FR"])).toBe("en");
    expect(resolvePreferredLanguage(undefined, [])).toBe("en");
  });
});
