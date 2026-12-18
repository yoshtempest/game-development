import { playerPath } from "@/utils/paths/player/playerPath";

/** Fases do Sigilo da Drika: sprites específicos, fora do `STATE_FOLDER`. */
export function resolveDrikaSprite(
  character: string,
  sigiloPhase?: string,
): string | null {
  if (character !== "drika") return null;
  if (sigiloPhase === "biting") {
    return playerPath("/drika/inFight/habilities/sigilo/bitingFinger.webp");
  }
  if (sigiloPhase === "risking") {
    return playerPath("/drika/inFight/habilities/sigilo/riskingGround.webp");
  }
  if (sigiloPhase === "getting") {
    return playerPath("/drika/inFight/habilities/sigilo/getArm.webp");
  }
  return null;
}
