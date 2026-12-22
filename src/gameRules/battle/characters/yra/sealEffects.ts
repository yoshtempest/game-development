import { YraConstants as C } from "@/data/characters/yra/seals";
import { BATTLE_LIMITS } from "@/gameRules/movement/constants";

export type YraEnemy = { id: string; x: number; y: number };

export type YraBlade = {
  kind: "blade";
  id: number;
  x: number;
  y: number;
  dir: 1 | -1;
  /** Graus acima da horizontal. */
  angle: number;
  /** Lâmina do ataque básico, e não do selo Conjurar. */
  basic?: boolean;
  /** Arremessada pelo clone de sombra. */
  fromClone?: boolean;
};

export type YraBeam = {
  kind: "beam";
  id: number;
  /** Mão da Yra: o jato nasce nela e cresce na direção `dir`. */
  x: number;
  y: number;
  dir: 1 | -1;
  length: number;
  ageMs: number;
};

export type YraCage = {
  kind: "cage";
  id: number;
  targetId: string;
  x: number;
  y: number;
  ageMs: number;
};

export type YraVortex = {
  kind: "vortex";
  id: number;
  targetId: string;
  x: number;
  /** Chão de onde o inimigo saiu e para onde ele volta. */
  baseY: number;
  ageMs: number;
};

export type YraClone = {
  kind: "clone";
  id: number;
  x: number;
  /** Pés dele. */
  y: number;
  dir: 1 | -1;
  pose: "idle" | "walk" | "throw";
  ageMs: number;
  /** Tempo até a próxima lâmina. */
  throwInMs: number;
};

/** Magia da Yra em cena: a simulação e o que a arena desenha. */
export type YraEffect = YraBlade | YraBeam | YraCage | YraVortex | YraClone;

/** O golpe mira o meio do corpo; o `y` do inimigo é o dos pés. */
function isAtHeight(
  enemy: YraEnemy,
  y: number,
  tolerance: number = C.HIT_HALF_HEIGHT_PX,
): boolean {
  return Math.abs(enemy.y - C.HAND_HEIGHT_PX - y) <= tolerance;
}

/** Anda um tick; `null` = saiu da arena. */
export function moveBlade(blade: YraBlade): YraBlade | null {
  const rad = (blade.angle * Math.PI) / 180;
  const x = blade.x + blade.dir * Math.cos(rad) * C.BLADE_SPEED_PX;
  const y = blade.y - Math.sin(rad) * C.BLADE_SPEED_PX;
  const outside = x < BATTLE_LIMITS.minX || x > BATTLE_LIMITS.maxX || y < 0;
  return outside ? null : { ...blade, x, y };
}

export function findBladeHit(
  blade: YraBlade,
  enemies: readonly YraEnemy[],
): YraEnemy | undefined {
  const tolerance = blade.basic
    ? C.BASIC_HIT_HALF_HEIGHT_PX
    : C.HIT_HALF_HEIGHT_PX;
  return enemies.find(
    (enemy) =>
      Math.abs(enemy.x - blade.x) <= C.BLADE_HIT_PX &&
      isAtHeight(enemy, blade.y, tolerance),
  );
}

/** Comprimento do jato: o alcance dele, sem passar da borda da arena. */
export function getBeamLength(x: number, dir: 1 | -1): number {
  const edge = dir === 1 ? BATTLE_LIMITS.maxX - x : x - BATTLE_LIMITS.minX;
  return Math.max(0, Math.min(C.BEAM_RANGE_PX, edge));
}

/** Fração do jato que já saiu da mão (0 a 1). */
export function getBeamReveal(ageMs: number): number {
  return Math.min(1, Math.max(0, ageMs / C.BEAM_REVEAL_MS));
}

/** Inimigos na parte do jato que já está em cena. */
export function getBeamTargets(
  beam: YraBeam,
  enemies: readonly YraEnemy[],
): readonly YraEnemy[] {
  const tip = beam.x + beam.dir * beam.length * getBeamReveal(beam.ageMs);
  const min = Math.min(beam.x, tip);
  const max = Math.max(beam.x, tip);
  return enemies.filter(
    (enemy) => enemy.x >= min && enemy.x <= max && isAtHeight(enemy, beam.y),
  );
}

/** `true` no tick em que o jato completa um pulso de dano. */
export function isBeamPulse(ageMs: number): boolean {
  const previous = Math.floor((ageMs - C.TICK_MS) / C.BEAM_PULSE_MS);
  return Math.floor(ageMs / C.BEAM_PULSE_MS) > previous;
}

/** Altura do arremesso: sobe e volta a zero no fim, onde continua até sumir. */
export function getLaunchHeight(ageMs: number): number {
  const t = Math.min(1, Math.max(0, ageMs / C.VORTEX_LAUNCH_MS));
  return 4 * C.VORTEX_HEIGHT_PX * t * (1 - t);
}

export function getNearestYraTarget(
  x: number,
  enemies: readonly YraEnemy[],
): YraEnemy | null {
  let best: YraEnemy | null = null;
  for (const enemy of enemies) {
    const distance = Math.abs(enemy.x - x);
    if (distance > C.TARGET_RANGE_PX) continue;
    if (!best || distance < Math.abs(best.x - x)) best = enemy;
  }
  return best;
}

/**
 * Um tick do clone de sombra: ele chega perto do inimigo mais próximo e, dali,
 * arremessa uma lâmina por vez. `null` = o tempo dele acabou.
 */
export function stepClone(
  clone: YraClone,
  enemies: readonly YraEnemy[],
): { clone: YraClone; throws: boolean } | null {
  const ageMs = clone.ageMs + C.TICK_MS;
  if (ageMs >= C.CLONE_MS) return null;
  const throwInMs = Math.max(0, clone.throwInMs - C.TICK_MS);
  const next: YraClone = { ...clone, ageMs, throwInMs, pose: "idle" };

  // A pose do arremesso termina antes de ele voltar a andar.
  if (throwInMs > C.CLONE_THROW_EVERY_MS - C.CLONE_THROW_POSE_MS) {
    return { clone: { ...next, pose: "throw" }, throws: false };
  }
  const target = getNearestYraTarget(clone.x, enemies);
  if (!target) return { clone: next, throws: false };

  if (target.x !== clone.x) next.dir = target.x > clone.x ? 1 : -1;
  if (Math.abs(target.x - clone.x) > C.CLONE_RANGE_PX) {
    next.x = clone.x + next.dir * C.CLONE_SPEED_PX;
    next.pose = "walk";
    return { clone: next, throws: false };
  }
  if (throwInMs > 0) return { clone: next, throws: false };
  return {
    clone: { ...next, pose: "throw", throwInMs: C.CLONE_THROW_EVERY_MS },
    throws: true,
  };
}
