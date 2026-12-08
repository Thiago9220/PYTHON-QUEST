/**
 * Todo caminho de asset citado no código (avatares, imagens, ícones de
 * conquista) precisa existir em client/public. Evita imagens quebradas como o
 * antigo avatar padrão "/avatars/hacker.webp", que nunca existiu.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { normalizeProfileAvatar, PROFILE_AVATARS } from "../../client/src/lib/profileAvatar";
import { getSpeakerAvatar, SECTOR_TRANSMISSIONS } from "../../client/src/lib/campaignStory";
import { WORLDS } from "../../client/src/lib/challenges";

const clientDir = path.resolve(import.meta.dirname, "../../client");
const publicDir = path.join(clientDir, "public");

// Sem o arquivo de música, o jogo toca o ambiente procedural.
const ALLOWED_MISSING = /^\/music\/[a-z0-9]+\.mp3$/;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.(tsx?|mjs|cjs|html)$/.test(name) ? [full] : [];
  });
}

const refs = new Map<string, string>();
for (const file of [...sourceFiles(path.join(clientDir, "src")), ...sourceFiles(path.join(clientDir, "electron"))]) {
  const text = readFileSync(file, "utf8");
  for (const match of text.matchAll(/["'`](\/(?:avatars|assets|achievements|music)\/[^"'`$\s)]+)["'`]/g)) {
    if (!refs.has(match[1])) refs.set(match[1], path.relative(clientDir, file));
  }
}

describe("assets referenciados no código", () => {
  it("encontra referências para checar", () => {
    expect(refs.size).toBeGreaterThan(50);
  });

  it.each([...refs.entries()])("%s (citado em %s) existe", (assetPath) => {
    if (ALLOWED_MISSING.test(assetPath)) return;
    expect(existsSync(path.join(publicDir, assetPath))).toBe(true);
  });

  it.each([...refs.keys()].filter((assetPath) => assetPath.endsWith(".webp")))("%s contém um WebP", (assetPath) => {
    const bytes = readFileSync(path.join(publicDir, assetPath));
    expect(bytes.toString("ascii", 0, 4)).toBe("RIFF");
    expect(bytes.toString("ascii", 8, 12)).toBe("WEBP");
  });
});

describe("avatar retirado do catálogo", () => {
  it("oculta a seleção antiga de perfis sem alterar outros avatares", () => {
    expect(existsSync(path.join(publicDir, "avatars", "galadriel.webp"))).toBe(false);
    expect(normalizeProfileAvatar("/avatars/galadriel.webp")).toBeNull();
    expect(normalizeProfileAvatar("https://example.com/avatars/galadriel.webp?v=2")).toBeNull();
    expect(normalizeProfileAvatar("/avatars/operator-1.webp")).toBe("/avatars/operator-1.webp");
    expect(normalizeProfileAvatar("/avatars/avatar_1.png")).toBe("/avatars/operator-1.webp");
  });

  it("deduplica AI-7 e mantém retratos distintos para os NPCs", () => {
    const ai7 = getSpeakerAvatar("AI-7", "en");
    expect(normalizeProfileAvatar("/avatars/guido.webp")).toBe(ai7);
    expect(normalizeProfileAvatar("/avatars/ai7_guide.png")).toBe(ai7);
    expect(PROFILE_AVATARS.filter((avatar) => avatar === ai7)).toHaveLength(1);
    const npcs = ["Iter-8, Autômato de Ciclos", "Mestre da Resiliência", "Proxy-01, Validador de Pacotes", "Guardião da Cripta"];
    expect(new Set(npcs.map((npc) => getSpeakerAvatar(npc, "pt"))).size).toBe(npcs.length);
  });
});

it("usa retratos nas transmissões e mensagens de acerto de todos os NPCs da campanha", () => {
  const speakers = new Set([
    ...Object.values(SECTOR_TRANSMISSIONS).flatMap((lines) => lines?.map(({ speaker }) => speaker) ?? []),
    ...WORLDS.flatMap(({ challenges }) => challenges.flatMap(({ successNpc, introNpc }) =>
      [successNpc, introNpc].filter((npc): npc is string => Boolean(npc))
    )),
  ]);

  for (const speaker of speakers) {
    const portrait = getSpeakerAvatar(speaker, "pt");
    expect(portrait, speaker).toMatch(/^\/avatars\/.+\.webp$/);
    expect(existsSync(path.join(publicDir, portrait)), speaker).toBe(true);
    expect(getSpeakerAvatar(speaker, "en"), speaker).toBe(portrait);
  }
});
