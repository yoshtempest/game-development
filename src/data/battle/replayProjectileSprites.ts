import { spriteMap } from "@/data/battle/projectileSprites";
import { npcPathProjectile, playerProjectilePath } from "@/utils/paths";

/** Sprites dos projéteis no replay, pela chave gravada no frame. */
export const REPLAY_PROJECTILE_SPRITES: Record<string, string> = {
  ...spriteMap,
  missile: playerProjectilePath("/missile.webp"),
  babidiBomb: playerProjectilePath("/babidiBomb.webp"),
  explosion: npcPathProjectile("/explosion.webp"),
  bigExplosion: npcPathProjectile("/bigExplosion.webp"),
};
