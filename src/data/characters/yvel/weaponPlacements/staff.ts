import type { YvelWeaponPlacements } from "./types";

export const STAFF_PLACEMENTS: YvelWeaponPlacements = {
  idle: [{ x: 52, y: 51, rotation: -65, scale: 1 }],
  idleCrounched: [{ x: 70, y: 45, rotation: -75, scale: 1.45 }],
  walk: [{ x: 84, y: 48, rotation: -80, scale: 1 }],
  run: [{ x: 96, y: 28, rotation: -60, scale: 1.15 }],
  walkCrounched: [{ x: 95, y: 47, rotation: -55, scale: 1.65 }],
  jump: [{ x: 95, y: 32, rotation: -65, scale: 1.04 }],
  falling: [{ x: 91, y: 47, rotation: -75, scale: 1 }],
  blocked: [{ x: 68, y: 16, rotation: -88, scale: 1.04 }],
  blockedWithSpear: [{ x: 70, y: 31, rotation: -56, scale: 1.05 }],
  attack: [{ x: 96, y: 16, rotation: -55, scale: 1.2 }],
  fallingAttack: [{ x: 67, y: 24, rotation: -40, scale: 1.6 }],
  pistol: [{ x: 87, y: 14, rotation: -60, scale: 0.95 }],
  slingshot: [{ x: 86, y: 17, rotation: -70, scale: 1 }],
  preAttackBow: [{ x: 90, y: 20, rotation: -75, scale: 1 }],
  attackBow: [{ x: 85, y: 17, rotation: -60, scale: 1.08 }],
  throw: [{ x: 92, y: 17, rotation: -45, scale: 1.25 }],
  copying: [{ x: 87, y: 38, rotation: -85, scale: 1.08 }],
  preKick: [{ x: 19, y: 34, rotation: -100, scale: 1 }],
  kickOne: [{ x: 3, y: 41, rotation: -120, scale: 1.35 }],
  kickTwo: [{ x: 3, y: 41, rotation: -120, scale: 1.35 }],
};
