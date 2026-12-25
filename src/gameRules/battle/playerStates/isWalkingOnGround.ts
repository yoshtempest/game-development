import { ALL_STATES } from "./constants";

/**
 * Andando ou correndo com os pés no chão: daqui o ataque básico não sai, só a
 * partir do `idle`. A altura entra na conta porque quem se desloca durante a
 * queda também fica em `walk`, e no ar o ataque continua valendo.
 */
export function isWalkingOnGround(
  player: Pick<Player, "state" | "y" | "groundY">,
): boolean {
  if (player.y < player.groundY) return false;
  return (
    ALL_STATES.MOVE_STATES.has(player.state) || player.state === "walkCrounched"
  );
}
