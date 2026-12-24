/**
 * Leva o Ematron até a instância. No ar ele aparece onde ela está e cai pela
 * gravidade comum, que o devolve ao chão (ou à pedra que estiver embaixo).
 */
export function teleportToClone(
  player: Player,
  clone: { x: number; y: number; direction: Direction },
  ground: number,
): Player {
  if (player.mode !== "battle") return player;
  return {
    ...player,
    x: clone.x,
    y: Math.min(clone.y, ground),
    groundY: ground,
    velY: 0,
    state: clone.y < ground ? "falling" : "idle",
    battleDirection: clone.direction,
  };
}
