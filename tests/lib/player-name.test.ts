/**
 * Codinome mostrado (client/src/lib/playerName.ts): o escolhido na introdução
 * vale mais que o nome da conta, e o padrão "Operador Steam" conta como vazio.
 */
import { describe, expect, it } from "vitest";
import { resolvePlayerName } from "../../client/src/lib/playerName";
import { STEAM_DEFAULT_PLAYER_NAME } from "../../client/src/lib/platform";

describe("codinome do operador", () => {
  it("o codinome do save vence o nome da conta", () => {
    expect(resolvePlayerName("Kaos", STEAM_DEFAULT_PLAYER_NAME)).toBe("Kaos");
    expect(resolvePlayerName("Kaos", "thiag")).toBe("Kaos");
  });

  it("sem codinome no save, usa o nome da conta", () => {
    expect(resolvePlayerName("", "PersonaSteam")).toBe("PersonaSteam");
    expect(resolvePlayerName(undefined, "PersonaSteam")).toBe("PersonaSteam");
  });

  it("o nome-padrão da Steam conta como vazio", () => {
    expect(resolvePlayerName(STEAM_DEFAULT_PLAYER_NAME, "PersonaSteam")).toBe("PersonaSteam");
    expect(resolvePlayerName("", STEAM_DEFAULT_PLAYER_NAME)).toBe("");
  });

  it("ignora espaços em volta e nomes só com espaços", () => {
    expect(resolvePlayerName("  Kaos  ", "PersonaSteam")).toBe("Kaos");
    expect(resolvePlayerName("   ", "PersonaSteam")).toBe("PersonaSteam");
  });
});
