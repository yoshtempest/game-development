import { getSpriteKey } from "@/components/Game/Battle/Projectile/getSpriteKey";
import {
  BabidiBombDropConstants,
  BabidiEnergyConstants,
} from "@/data/characters/babidi";
import { GENKI_DAMA_BASE_SIZE } from "@/data/characters/ematron";
import { ProjectileConstants } from "@/data/projectile";
import type {
  BabidiBombDropVisual,
  BabidiEnergyProjectile,
  BabidiMissileProjectile,
} from "@/utils/types/character/babidi";
import type { GenkiDamaVisual } from "@/utils/types/character/ematron";
import type { NatsukiSphere } from "@/utils/types/character/natsuki";
import type { ReplayProjectile } from "@/utils/types/replay";

/** Tudo que voa na batalha, vindo de cada dono do seu estado. */
export type ReplayProjectileSources = {
  npcProjectiles: Projectile[];
  playerProjectile: PlayerSpecialProjectile | null;
  energyProjectiles: BabidiEnergyProjectile[];
  missileProjectiles: BabidiMissileProjectile[];
  bombDrop: BabidiBombDropVisual | null;
  sphere: NatsukiSphere | null;
  genkiDama: GenkiDamaVisual | null;
};

/** Larguras dos componentes da batalha (`Projectile` e `Entities/Projectiles`). */
const NPC_WIDTH = 100;
const FRAGMENT_WIDTH = 50;
const SPEAR_WIDTH = 60;
const MERGING_SPHERE_WIDTH = 40;
const SPECIAL_WIDTH = 55;
const SPHERE_WIDTH = 32;
const MISSILE_WIDTH = 100;
const MISSILE_EXPLOSION_WIDTH = 64;

function fromNpc(projectile: Projectile, now: number): ReplayProjectile[] {
  const s = getSpriteKey(projectile);
  switch (projectile.variant) {
    case "cut":
      return [projectile.upper, projectile.lower].map(({ x, y }) => ({
        s,
        x,
        y,
        w: FRAGMENT_WIDTH,
      }));
    case "rain":
      // Durante o aviso as lanças ainda não estão na tela.
      return now - projectile.warningStartTime < projectile.warningDuration
        ? []
        : projectile.spears.map(({ x, y }) => ({
            s,
            x,
            y,
            w: SPEAR_WIDTH,
            f: "v",
          }));
    case "ground":
      return [
        {
          s,
          x: projectile.x,
          y: projectile.y,
          w: ProjectileConstants.GROUND_SPRITE_WIDTH,
          a: "middleLeft",
        },
      ];
    default:
      return [{ s, x: projectile.x, y: projectile.y, w: NPC_WIDTH }];
  }
}

function fromSpecial(p: PlayerSpecialProjectile): ReplayProjectile[] {
  if (p.phase !== "merge") {
    return [
      { s: "purpleSphere", x: p.x, y: p.y, w: SPECIAL_WIDTH, a: "center" },
    ];
  }
  return mergingSpheres(p.blueX, p.blueY, p.redX, p.redY);
}

function mergingSpheres(
  blueX: number,
  blueY: number,
  redX: number,
  redY: number,
): ReplayProjectile[] {
  const w = MERGING_SPHERE_WIDTH;
  return [
    { s: "blueSphere", x: blueX, y: blueY, w, a: "center" },
    { s: "redSphere", x: redX, y: redY, w, a: "center" },
  ];
}

function fromSphere(sphere: NatsukiSphere): ReplayProjectile[] {
  const { x, y } = sphere;
  if (sphere.phase === "junction") {
    return mergingSpheres(
      sphere.blueX ?? x,
      sphere.blueY ?? y,
      sphere.redX ?? x,
      sphere.redY ?? y,
    );
  }
  return [
    {
      s: `${sphere.variant}Sphere`,
      x,
      y,
      w: SPHERE_WIDTH * sphere.scale,
      a: "sphere",
    },
  ];
}

function fromBombDrop(bomb: BabidiBombDropVisual): ReplayProjectile[] {
  const x = bomb.targetX;
  if (bomb.phase === "falling") {
    // A queda é uma animação CSS: sem posição por frame, vale o meio dela.
    const y = (bomb.portalY + bomb.targetY) / 2;
    const w = BabidiBombDropConstants.BOMB_SIZE;
    return [{ s: "babidiBomb", x, y, w, a: "center" }];
  }
  if (bomb.phase === "exploding") {
    const w = BabidiBombDropConstants.EXPLOSION_SIZE;
    return [{ s: "bigExplosion", x, y: bomb.targetY, w, a: "center" }];
  }
  return [];
}

/** Projéteis em cena no instante do frame, já no formato gravado. */
export function buildReplayProjectiles(
  sources: ReplayProjectileSources,
  now: number,
): ReplayProjectile[] {
  const { playerProjectile, bombDrop, sphere, genkiDama } = sources;
  const projectiles: ReplayProjectile[] = [
    ...sources.npcProjectiles.flatMap((p) => fromNpc(p, now)),
    ...sources.energyProjectiles.map(
      (p): ReplayProjectile => ({
        s: p.sprite,
        x: p.x,
        y: p.y,
        w: BabidiEnergyConstants.SPRITE_WIDTH / 2,
        a: "center",
        ...(p.dirY !== 0 && { r: p.dirY < 0 ? -90 : 90 }),
        ...(p.dirX < 0 && { f: "h" as const }),
      }),
    ),
    ...sources.missileProjectiles.map(
      (p): ReplayProjectile =>
        p.phase === "exploding"
          ? {
              s: "explosion",
              x: p.x,
              y: p.y,
              w: MISSILE_EXPLOSION_WIDTH,
              a: "center",
            }
          : {
              s: "missile",
              x: p.x,
              y: p.y,
              w: MISSILE_WIDTH,
              a: "center",
              r: Math.round(p.angle),
            },
    ),
    ...(playerProjectile ? fromSpecial(playerProjectile) : []),
    ...(bombDrop ? fromBombDrop(bombDrop) : []),
    ...(sphere ? fromSphere(sphere) : []),
  ];
  if (genkiDama) {
    projectiles.push({
      s: "genkiDama",
      x: genkiDama.x,
      y: genkiDama.y,
      w: GENKI_DAMA_BASE_SIZE * genkiDama.scale,
      a: "above",
    });
  }
  return projectiles.map((p) => ({
    ...p,
    x: Math.round(p.x),
    y: Math.round(p.y),
    w: Math.round(p.w),
  }));
}
