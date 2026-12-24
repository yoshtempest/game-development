/**
 * Joga o jogador na vertical, já solto de agarrão ou arremesso: os dois o
 * prendem no lugar e a física não chegaria a movê-lo.
 */
export function launchPlayer(player: Player, velY: number): Player {
  if (player.mode !== "battle") return player;
  return {
    ...player,
    velY,
    // Parado no chão a física ignora velocidade para baixo; 1px o tira de lá.
    y: velY < 0 ? player.y - 1 : player.y,
    grabbedUntil: 0,
    throwStartTime: 0,
    state: velY < 0 ? "jump" : "falling",
  };
}
