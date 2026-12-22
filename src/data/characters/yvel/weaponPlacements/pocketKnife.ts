import type { YvelWeaponPlacements } from "./types";

export const POCKET_KNIFE_PLACEMENTS: YvelWeaponPlacements = {
  idle: [
    { x: 52, y: 51, rotation: 60, scale: 1 },
    { x: 46, y: 51, rotation: 48, scale: 1, behind: true },
  ],
  idleCrounched: [
    { x: 70, y: 45, rotation: -10, scale: 1.45 },
    { x: 53, y: 91, rotation: -22, scale: 1.45, behind: true },
  ],
  walk: [
    { x: 84, y: 48, rotation: 0, scale: 1 },
    { x: 30, y: 52, rotation: -12, scale: 1, behind: true },
  ],
  run: [
    { x: 96, y: 28, rotation: -20, scale: 1.15 },
    { x: 35, y: 27, rotation: -32, scale: 1.15, behind: true },
  ],
  walkCrounched: [
    { x: 95, y: 47, rotation: 0, scale: 1.65 },
    { x: 60, y: 87, rotation: -12, scale: 1.65, behind: true },
  ],
  jump: [
    { x: 95, y: 32, rotation: -30, scale: 1.04 },
    { x: 23, y: 19, rotation: -42, scale: 1.04, behind: true },
  ],
  falling: [
    { x: 91, y: 47, rotation: 20, scale: 1 },
    { x: 33, y: 49, rotation: 8, scale: 1, behind: true },
  ],
  blocked: [
    { x: 68, y: 16, rotation: -60, scale: 1.04 },
    { x: 49, y: 16, rotation: -72, scale: 1.04, behind: true },
  ],
  blockedWithSpear: [
    { x: 70, y: 31, rotation: -40, scale: 1.05 },
    { x: 87, y: 6, rotation: -52, scale: 1.05, behind: true },
  ],
  attack: [
    { x: 96, y: 16, rotation: 0, scale: 1.2 },
    { x: 55, y: 25, rotation: -12, scale: 1.2, behind: true },
  ],
  fallingAttack: [
    { x: 67, y: 24, rotation: 20, scale: 1.6 },
    { x: 13, y: 17, rotation: 8, scale: 1.6, behind: true },
  ],
  pistol: [
    { x: 87, y: 14, rotation: 0, scale: 0.95 },
    { x: 81, y: 14, rotation: -12, scale: 0.95, behind: true },
  ],
  slingshot: [
    { x: 86, y: 17, rotation: -20, scale: 1 },
    { x: 69, y: 14, rotation: -32, scale: 1, behind: true },
  ],
  preAttackBow: [
    { x: 90, y: 20, rotation: -10, scale: 1 },
    { x: 39, y: 15, rotation: -22, scale: 1, behind: true },
  ],
  attackBow: [
    { x: 85, y: 17, rotation: 0, scale: 1.08 },
    { x: 35, y: 13, rotation: -12, scale: 1.08, behind: true },
  ],
  throw: [
    { x: 92, y: 17, rotation: -10, scale: 1.25 },
    { x: 39, y: 25, rotation: -22, scale: 1.25, behind: true },
  ],
  copying: [
    { x: 87, y: 38, rotation: -30, scale: 1.08 },
    { x: 21, y: 34, rotation: -42, scale: 1.08, behind: true },
  ],
  preKick: [
    { x: 19, y: 34, rotation: 150, scale: 1 },
    { x: 68, y: 14, rotation: 138, scale: 1, behind: true },
  ],
  kickOne: [
    { x: 3, y: 41, rotation: 170, scale: 1.35 },
    { x: 39, y: 17, rotation: 158, scale: 1.35, behind: true },
  ],
  kickTwo: [
    { x: 3, y: 41, rotation: 170, scale: 1.35 },
    { x: 38, y: 17, rotation: 158, scale: 1.35, behind: true },
  ],
};
