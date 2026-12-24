import type { ReplayFrame } from "@/utils/types/replay";

const PLAYER_DAMAGE_TYPES = new Set(["player", "special", "crit"]);

/** Maior golpe do jogador visível no quadro; 0 se não houver. */
export function getFramePlayerDamage(frame: ReplayFrame): number {
  return frame.dmg.reduce(
    (max, d) => (PLAYER_DAMAGE_TYPES.has(d.ty) ? Math.max(max, d.v) : max),
    0,
  );
}

export function getPeakDamageFrameIndex(frames: ReplayFrame[]): number {
  let bestIdx = 0;
  let bestDmg = 0;

  frames.forEach((frame, index) => {
    const damage = getFramePlayerDamage(frame);
    if (damage > bestDmg) {
      bestDmg = damage;
      bestIdx = index;
    }
  });

  return bestIdx;
}
