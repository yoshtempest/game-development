import { getBabidiAttackMode } from "@/utils/character/babidiAttackMode";
import { playerPath } from "@/utils/paths/player/playerPath";
import type { BabidiAttackVariant } from "@/utils/types/character/babidi/attack";

/** Sprites do Babidi: portais, rede, bloqueio (shield) e os dois modos de ataque. */
export function resolveBabidiSprite(
  character: string,
  state: PlayerState,
  babidiAttackVariant?: BabidiAttackVariant,
  folder?: string | null,
): string | null {
  if (character !== "babidi") return null;
  if (state === "babidiPortalAttack") {
    return playerPath("/babidi/inFight/habilities/portals/upAttack.webp");
  }
  if (state === "preAbility" || state === "ability") {
    return playerPath("/babidi/inFight/habilities/fishingNet/pointing.webp");
  }
  if (state === "falling") {
    return playerPath("/babidi/inFight/landing.webp");
  }
  // Não existe `blocked.webp`: o shield é um overlay e o corpo fica no idle.
  if (state === "blocked") {
    return playerPath(`/babidi/inFight/${getBabidiAttackMode()}/idle/idle.webp`);
  }
  if (folder === "attack") {
    if (getBabidiAttackMode() === "withMissile") {
      const file = state === "attack" ? "attack" : "preAttack";
      return playerPath(`/babidi/inFight/withMissile/attacks/${file}.webp`);
    }
    const variant = babidiAttackVariant ?? "right";
    const file =
      variant === "left"
        ? "leftHandAttack"
        : variant === "both"
          ? "bothSidesAttack"
          : "rightHandAttack";
    return playerPath(`/babidi/inFight/withGun/attacks/${file}.webp`);
  }
  return null;
}
