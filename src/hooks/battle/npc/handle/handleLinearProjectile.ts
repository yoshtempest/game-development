import { ProjectileConstants, ProjectileHpConstants } from "@/data/projectile";
import {
  shouldCutProjectile,
  createSlicedProjectile,
} from "@/gameRules/npc/projectile/cutProjectile";
import {
  crouchDodgesProjectile,
  getProjectileHitY,
  type ProjectileHeight,
} from "@/gameRules/npc/projectile/crouchDodge";
import {
  REFLECTED_PROJECTILE_RANGE_X,
  REFLECTED_PROJECTILE_RANGE_Y,
} from "@/gameRules/battle/characters/babidi/babidiShield";
import { rollProjectileOnHitStatus } from "@/gameRules/npc/projectile/onHitStatus";
import { tryMeleeIntercept } from "@/hooks/battle/npc/tryMeleeIntercept";
import type { StrikeOpts } from "@/hooks/battle/npc/apply/applyPlayerStrike";
import type { DamageKind } from "@/utils/types/battle/damageKind";
import type { NewPlayerStatus } from "@/utils/types/battle/status";

export type LinearOpts = {
  playerX: number;
  playerY: number;
  playerState: PlayerState;
  playerCharacter?: string;
  playerDirection?: Direction;
  npcClass: NPCClass;
  sphere?: PlayerSpecialProjectile;
  onDestroyed?: () => void;
  claimToken?: StrikeOpts["claimToken"];
  resolveHit?: StrikeOpts["resolveHit"];
  spawnDamage?: StrikeOpts["spawnDamage"];
  /**
   * Acerto no player. `status` chega preenchido quando o projétil carrega
   * `onHitStatus` e a rolagem da chance passou (ex: veneno do cuspe ácido).
   */
  onHit: (damageKind?: DamageKind, status?: NewPlayerStatus) => void;
  onPullPlayer?: (x: number) => void;
  onMiss?: (x: number) => void;
  onStick?: () => void;
  npcX?: number;
  npcY?: number;
  /** Escudo encantado do babidi pronto para devolver o projétil. */
  shieldReflects?: boolean;
  /** Projétil devolvido pelo escudo acertou o NPC. */
  onReflectedHit?: (damageKind?: DamageKind) => void;
  /** Multiplicador de tempo da entidade (regra `gameRules/battle/tempo`). */
  speedScale?: number;
};

/**
 * Voo de volta do projétil devolvido: só enxerga o NPC. Passa direto pelo
 * jogador e pelos golpes dele, senão o próprio Babidi o destruiria na saída.
 */
function moveReflected(
  p: ProjectileCommon,
  opts: LinearOpts,
): ProjectileCommon | null {
  if (
    opts.npcX !== undefined &&
    opts.npcY !== undefined &&
    Math.abs(opts.npcX - p.x) <= REFLECTED_PROJECTILE_RANGE_X &&
    Math.abs(opts.npcY - p.y) <= REFLECTED_PROJECTILE_RANGE_Y
  ) {
    opts.onReflectedHit?.(p.damageType);
    return null;
  }

  const margin = ProjectileConstants.OFFSCREEN_MARGIN;
  const isOffscreen =
    p.x < -margin ||
    p.x > ProjectileConstants.MAP_WIDTH + margin ||
    p.y < -margin ||
    p.y > ProjectileConstants.MAP_HEIGHT + margin;
  return isOffscreen ? null : p;
}

export function handleLinearProjectile(
  p: ProjectileCommon | ProjectilePull,
  opts: LinearOpts,
): ProjectileCommon | ProjectilePull | ProjectileCut | null {
  if (p.state === "walk") {
    if (Date.now() - p.createdAt >= 500) {
      return { ...p, state: "idle" };
    }
    return p;
  }

  const speed = ProjectileConstants.SPEED * (opts.speedScale ?? 1);
  const next = {
    ...p,
    x: p.x + p.dirX * speed,
    y: p.y + p.dirY * speed,
  };

  if (next.variant === "common" && next.reflected) {
    return moveReflected(next, opts);
  }

  // Colisão com a esfera do Natsuki em voo: a esfera (indestrutível) aniquila
  // projéteis inimigos no seu caminho.
  if (
    opts.sphere &&
    !next.indestructible &&
    Math.abs(opts.sphere.x - next.x) <=
      ProjectileHpConstants.SPHERE_HIT_RANGE_X &&
    Math.abs(opts.sphere.y - next.y) <= ProjectileHpConstants.SPHERE_HIT_RANGE_Y
  ) {
    opts.onDestroyed?.();
    return null;
  }

  // Golpe do jogador (básico ou special) intercepta o projétil no alcance: o
  // Marshadow divide em duas partes (corte nunca destrói); os demais causam o
  // dano real do ataque.
  const intercepted = tryMeleeIntercept(p, next, opts);
  if (intercepted !== undefined) return intercepted;

  if (
    next.x < -ProjectileConstants.OFFSCREEN_MARGIN ||
    next.x >
      ProjectileConstants.MAP_WIDTH + ProjectileConstants.OFFSCREEN_MARGIN ||
    next.y < -ProjectileConstants.OFFSCREEN_MARGIN ||
    next.y >
      ProjectileConstants.MAP_HEIGHT + ProjectileConstants.OFFSCREEN_MARGIN
  ) {
    if (p.variant === "common" && p.landsOnGround) {
      const landX = Math.max(
        0,
        Math.min(ProjectileConstants.MAP_WIDTH, next.x),
      );
      opts.onMiss?.(landX);
    }
    return null;
  }

  const dx = Math.abs(opts.playerX - next.x);
  const isDashing = opts.playerState === "dash";
  // Elevação do projétil: `common` declara no dado (`canCrouchDodge: false`
  // = terrestre, ex: papel em chamas do Maugrelo), `pull` é aéreo.
  const height: ProjectileHeight =
    p.variant === "common" && p.canCrouchDodge === false ? "ground" : "air";
  const dodgeProjectile =
    isDashing || crouchDodgesProjectile(opts.playerState, height);

  const hitY = getProjectileHitY(opts.playerY, opts.playerState, height);
  const hitDy = Math.abs(hitY - next.y);

  if (dx < 40 && hitDy <= 160 && !dodgeProjectile) {
    const cut = shouldCutProjectile({
      projectile: next,
      playerX: opts.playerX,
      playerY: opts.playerY,
      playerState: opts.playerState,
      playerCharacter: opts.playerCharacter ?? "",
      playerDirection: opts.playerDirection ?? "left",
      npcClass: opts.npcClass,
    });
    if (cut) {
      return createSlicedProjectile(next, next.x, next.y);
    }

    if (
      next.variant === "common" &&
      !next.landsOnGround &&
      opts.shieldReflects &&
      opts.playerState === "blocked"
    ) {
      // O bloqueio é resolvido como sempre (medidor, som, shield na tela); a
      // diferença é que o projétil volta em vez de sumir.
      opts.onHit(next.damageType);
      return {
        ...next,
        dirX: -next.dirX,
        dirY: -next.dirY,
        reflected: true,
      };
    }

    if (p.variant === "pull") {
      opts.onPullPlayer?.(p.pullTargetX);
    }
    if (p.variant === "common" && p.landsOnGround) {
      opts.onStick?.();
    } else {
      opts.onHit(p.damageType, rollProjectileOnHitStatus(p));
    }
    return null;
  }

  return next;
}
