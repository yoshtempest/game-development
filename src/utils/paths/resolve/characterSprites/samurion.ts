import { getSamuelBattleSprite } from "@/data/characters/samurion/battleSprites";
import { playerPath } from "@/utils/paths/player/playerPath";

/**
 * O Samuel não tem pose "sem arma" em batalha: a arte está toda dividida pelas
 * pastas de cada arma do grimório, por isso ele nunca chega no caminho
 * genérico `inFight/<pasta>/<estado>.webp`, que não existe para ele.
 */
export function resolveSamurionSprite(
  character: string,
  state: PlayerState,
  weapon?: string,
): string | null {
  if (character !== "samurion") return null;
  return playerPath(
    `/samurion/inFight/${getSamuelBattleSprite(state, weapon)}.webp`,
  );
}
