import {
  SAMUEL_WEAPON_POSE_MS,
  SamuelWeaponSkillConstants as C,
} from "@/data/characters/samurion/weaponSkills";
import type { GutsEnemy } from "@/gameRules/battle/characters/samurion/gutsSkills";

/** Lança do Punhal Gladius: voa até o alvo e fica cravada nele. */
export type GladiusLance = {
  id: number;
  targetId: string;
  x: number;
  y: number;
  dir: 1 | -1;
  ageMs: number;
  /** Tempo que falta cravada; `null` = ainda voando. */
  stuckLeftMs: number | null;
};

/** Pedra da avalanche brotando do chão. */
export type AvalancheRock = { id: number; x: number; y: number; ageMs: number };

/** Frente da avalanche: parte do Samuel para os dois lados. */
export type Avalanche = {
  originX: number;
  y: number;
  reach: number;
  hitIds: readonly string[];
};

/** Inimigo no ar por causa da avalanche. */
export type Lift = { id: string; baseY: number; ageMs: number };

export type SamuelWeaponVisual = {
  lances: readonly GladiusLance[];
  rocks: readonly AvalancheRock[];
};

const STATES: ReadonlySet<string> = new Set(Object.keys(SAMUEL_WEAPON_POSE_MS));

export function isSamuelWeaponSkillState(
  state: PlayerState,
): state is PlayerSamuelWeaponState {
  return STATES.has(state);
}

/**
 * Um tick da lança. `hit` só sai no tick em que ela crava; `lance: null` = saiu
 * de cena (o tempo acabou ou o alvo morreu).
 */
export function stepLance(
  lance: GladiusLance,
  target: GutsEnemy | undefined,
): { lance: GladiusLance | null; hit: boolean } {
  if (!target) return { lance: null, hit: false };
  const ageMs = lance.ageMs + C.TICK_MS;

  if (lance.stuckLeftMs !== null) {
    const stuckLeftMs = lance.stuckLeftMs - C.TICK_MS;
    return {
      hit: false,
      lance:
        stuckLeftMs > 0
          ? { ...lance, x: target.x, y: target.y, ageMs, stuckLeftMs }
          : null,
    };
  }

  const gap = target.x - lance.x;
  const dir = gap < 0 ? -1 : 1;
  if (Math.abs(gap) <= C.LANCE_HIT_PX) {
    return {
      hit: true,
      lance: {
        ...lance,
        x: target.x,
        y: target.y,
        ageMs,
        stuckLeftMs: C.LANCE_STUCK_MS,
      },
    };
  }
  if (ageMs >= C.LANCE_MAX_FLIGHT_MS) return { lance: null, hit: false };

  // A altura acompanha o alvo aos poucos, para acertar também quem pulou.
  return {
    hit: false,
    lance: {
      ...lance,
      dir,
      ageMs,
      x: lance.x + dir * Math.min(C.LANCE_SPEED_PX, Math.abs(gap)),
      y: lance.y + (target.y - lance.y) * 0.2,
    },
  };
}

/** Quem a frente da avalanche alcançou agora. Cada inimigo só conta uma vez. */
export function getAvalancheHits(
  { originX, reach, hitIds }: Avalanche,
  enemies: readonly GutsEnemy[],
): GutsEnemy[] {
  return enemies.filter(
    (e) => !hitIds.includes(e.id) && Math.abs(e.x - originX) <= reach,
  );
}

/** Altura do arremesso: sobe e desce num arco, e termina de volta no chão. */
export function getLiftHeight(ageMs: number): number {
  const t = Math.min(1, ageMs / C.LIFT_MS);
  return C.LIFT_HEIGHT_PX * 4 * t * (1 - t);
}
