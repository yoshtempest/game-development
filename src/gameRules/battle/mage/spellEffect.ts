import type { MageElement } from "@/data/characters/mage/elements";
import type { SpellLevel } from "@/data/characters/mage/spellLevels";
import type { MageSpell } from "@/data/characters/mage/spells";
import { MageConstants as C } from "@/data/characters/mage/constants";
import { BATTLE_LIMITS } from "@/gameRules/movement/constants";

export type MageEnemy = { id: string; x: number; y: number };

/** Magia em cena: tanto a simulação quanto o que a arena desenha. */
export type MageEffect = {
  id: number;
  spell: MageSpell;
  elements: readonly MageElement[];
  /** Nível de carga com que foi lançada. */
  level: SpellLevel;
  x: number;
  y: number;
  dir: 1 | -1;
  size: number;
  /** Tempo de cena até sumir; `Infinity` para quem some por posição. */
  lifeMs: number;
  /** Negativo = ainda não entrou em cena (disparos em sequência). */
  ageMs: number;
  hitIds: readonly string[];
  /** Deixou pedras que seguram inimigos enquanto está em cena. */
  leavesRocks?: boolean;
};

export type SpellHit = { effect: MageEffect; enemy: MageEnemy };

export type StepResult = {
  /** `null` = saiu de cena. */
  effect: MageEffect | null;
  hits: readonly SpellHit[];
};

export function getNearestEnemy(
  x: number,
  enemies: readonly MageEnemy[],
  range: number = Infinity,
): MageEnemy | null {
  let best: MageEnemy | null = null;
  for (const enemy of enemies) {
    const distance = Math.abs(enemy.x - x);
    if (distance > range) continue;
    if (!best || distance < Math.abs(best.x - x)) best = enemy;
  }
  return best;
}

/** Projétil e onda: anda, acerta quem alcança e some na borda. */
function stepMoving(
  effect: MageEffect,
  enemies: readonly MageEnemy[],
): StepResult {
  const { shape } = effect.spell;
  if (shape.kind !== "projectile" && shape.kind !== "wave") {
    return { effect, hits: [] };
  }
  const pierce = shape.kind === "wave" || !!shape.pierce;
  let { dir, y } = effect;

  if (shape.kind === "projectile" && shape.homing) {
    const target = getNearestEnemy(effect.x, enemies);
    if (target) {
      if (Math.abs(target.x - effect.x) > shape.speed) {
        dir = target.x > effect.x ? 1 : -1;
      }
      const dy = target.y - C.HAND_HEIGHT_PX - y;
      y += Math.sign(dy) * Math.min(Math.abs(dy), shape.speed / 2);
    }
  }

  const x = effect.x + dir * shape.speed;
  const touched = enemies.filter(
    (enemy) =>
      !effect.hitIds.includes(enemy.id) &&
      Math.abs(enemy.x - x) <= effect.size / 2 + shape.speed &&
      (shape.kind === "wave" ||
        Math.abs(enemy.y - C.HAND_HEIGHT_PX - y) <= C.HIT_HEIGHT_PX),
  );
  const struck = pierce ? touched : touched.slice(0, 1);
  const next: MageEffect = {
    ...effect,
    x,
    y,
    dir,
    hitIds: [...effect.hitIds, ...struck.map((enemy) => enemy.id)],
  };
  const gone =
    (!pierce && struck.length > 0) ||
    x < BATTLE_LIMITS.minX - effect.size ||
    x > BATTLE_LIMITS.maxX + effect.size;

  return {
    effect: gone ? null : next,
    hits: struck.map((enemy) => ({ effect: next, enemy })),
  };
}

/**
 * Magia que barra inimigos: a Muralha e as pedras que a Subterra deixa quando
 * brota do chão.
 */
export function isBarrierEffect(effect: MageEffect): boolean {
  return effect.spell.shape.kind === "wall" || !!effect.leavesRocks;
}

/** Avança a magia um tick. Pura: quem chama aplica os acertos. */
export function stepSpellEffect(
  effect: MageEffect,
  enemies: readonly MageEnemy[],
): StepResult {
  const ageMs = effect.ageMs + C.TICK_MS;
  const aged = { ...effect, ageMs };
  if (ageMs < 0) return { effect: aged, hits: [] };

  const { shape } = effect.spell;
  if (shape.kind === "projectile" || shape.kind === "wave") {
    return stepMoving(aged, enemies);
  }

  const crossed = (at: number) => effect.ageMs < at && ageMs >= at;
  const lands =
    shape.kind === "turret"
      ? Math.floor(ageMs / shape.everyMs) >
        Math.floor(Math.max(0, effect.ageMs) / shape.everyMs)
      : (shape.kind === "eruption" ||
          shape.kind === "strike" ||
          shape.kind === "melee") &&
        crossed(shape.kind === "melee" ? C.TICK_MS : C.WINDUP_MS);

  const hits = lands
    ? enemies
        .filter((e) => Math.abs(e.x - aged.x) <= aged.size / 2)
        .map((enemy) => ({ effect: aged, enemy }))
    : [];
  return { effect: ageMs >= aged.lifeMs ? null : aged, hits };
}
