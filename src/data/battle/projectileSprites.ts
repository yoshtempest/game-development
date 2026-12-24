import { FEATHER_SPRITE } from "@/data/battle/featherSprite";
import {
  npcPathPets,
  npcPathProjectile,
  playerProjectilePath,
} from "@/utils/paths";
import { yraSkillPath } from "@/utils/paths/characters/yra/yraSkillPath";

export const spriteMap: Record<string, string> = {
  dish: npcPathProjectile("/dish.webp"),
  pinkFlask: npcPathProjectile("/pinkFlask.webp"),
  yellowFlask: npcPathProjectile("/yellowFlask.webp"),
  acid: npcPathProjectile("/acid.webp"),
  "goat-idle": npcPathPets("/goat/default.webp"),
  "goat-walk": npcPathPets("/goat/walk.webp"),
  staff: npcPathProjectile("/staff.webp"),
  spear: npcPathProjectile("/spear.webp"),
  spoon: npcPathProjectile("/spoon.webp"),
  feather: FEATHER_SPRITE,
  knife: npcPathProjectile("/knife.webp"),
  paper: npcPathProjectile("/paper.webp"),
  burst: npcPathProjectile("/burst.webp"),
  manimPotion: npcPathProjectile("/manimPotion.webp"),
  burstExplosion: npcPathProjectile("/burstExplosion.webp"),
  denisLead: npcPathProjectile("/denisLead.webp"),
  denisLeadExplosion: npcPathProjectile("/denisLeadExplosion.webp"),
  neimitoRock: npcPathProjectile("/neimitoRock.webp"),
  evilMortyLaserShot: npcPathProjectile("/evilMorty/laserShot.webp"),
  evilMortyRocket: npcPathProjectile("/evilMorty/rocket.webp"),
  blueSphere: playerProjectilePath("/blueSphere.webp"),
  redSphere: playerProjectilePath("/redSphere.webp"),
  purpleSphere: playerProjectilePath("/purpleSphere.webp"),
  fireball: playerProjectilePath("/fireball.webp"),
  waterBlade: yraSkillPath("blade"),
  energyAttack: playerProjectilePath("/energyAttack.webp"),
  yellowDog: playerProjectilePath("/yellowDog.webp"),
  blueDog: playerProjectilePath("/blueDog.webp"),
  // Genki Dama do Ematron: projétil e effect ficam em player/projectiles/
  genkiDama: playerProjectilePath("/genkiDama.webp"),
  genkiDamaChargeEffect: playerProjectilePath("/chargeEffect.webp"),
};
