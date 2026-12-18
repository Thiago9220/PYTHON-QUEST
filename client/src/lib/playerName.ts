import { STEAM_DEFAULT_PLAYER_NAME } from "./platform";

/**
 * Codinome que o jogo mostra: o primeiro nome válido da lista. Quem chama passa
 * o codinome do save antes do nome da conta, porque é o que o jogador escolheu na
 * campanha. O nome-padrão da Steam conta como vazio: não aparece na ficha nem vem
 * preenchido na tela de codinome.
 */
export function resolvePlayerName(...candidates: Array<string | null | undefined>): string {
  for (const candidate of candidates) {
    const name = candidate?.trim();
    if (name && name !== STEAM_DEFAULT_PLAYER_NAME) return name;
  }
  return "";
}
