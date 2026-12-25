import { isWalkingOnGround } from "./playerStates/isWalkingOnGround";

/**
 * Tempo após soltar o bloqueio em que o ataque ainda sai como contra-ataque.
 * No toque, o mesmo polegar solta B e aperta L: sem a folga, o golpe virava um
 * ataque comum.
 */
export const COUNTER_GRACE_MS = 200;

/** O ataque de agora ainda conta como saído do bloqueio recém-solto? */
export function isCounterReady(
  player: Pick<Player, "state" | "y" | "groundY">,
  blockReleasedAt: number,
  now: number,
): boolean {
  if (now - blockReleasedAt > COUNTER_GRACE_MS) return false;
  if (player.y < player.groundY) return false;
  return player.state === "idle" || isWalkingOnGround(player);
}
