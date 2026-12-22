import { playerPathLaricellHabilities } from "@/utils/paths/index";

const SMOKE_BOMB_SPRITES: Partial<Record<PlayerState, string>> = {
  preThrowBomb: "preThrow",
  throwBomb: "throw",
};

/** Poses da Bomba de Fumaça da laricell (`habilities/smokeBomb/`). */
export function resolveLaricellSprite(
  character: string,
  state: PlayerState,
): string | null {
  const file = SMOKE_BOMB_SPRITES[state];
  if (character !== "laricell" || !file) return null;
  return playerPathLaricellHabilities(`smokeBomb/${file}.webp`);
}
