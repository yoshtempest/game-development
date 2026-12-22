import { DOUBLE_SWORDS_PLACEMENTS } from "./doubleSwords";
import { LONG_SWORD_PLACEMENTS } from "./longSword";
import { ANGEL_BLADES_PLACEMENTS } from "./angelBlades";
import { POCKET_KNIFE_PLACEMENTS } from "./pocketKnife";
import { KNIFE_PLACEMENTS } from "./knife";
import { KUNAIS_PLACEMENTS } from "./kunais";
import { AXE_PLACEMENTS } from "./axe";
import { HAMMER_PLACEMENTS } from "./hammer";
import { SCYTHE_PLACEMENTS } from "./scythe";
import { SPEAR_PLACEMENTS } from "./spear";
import { STAFF_PLACEMENTS } from "./staff";
import { PISTOL_PLACEMENTS } from "./pistol";
import { COLT_PLACEMENTS } from "./colt";
import { SNIPER_PLACEMENTS } from "./sniper";
import { BOW_PLACEMENTS } from "./bow";
import type { YvelWeapon } from "@/data/characters/yvel/yvelWeapons";
import type { YvelWeaponPlacements } from "./types";

export type { WeaponPlacement, YvelWeaponPlacements } from "./types";

/**
 * Lista de armas do Yvel (issue #658): cada arma tem posição, escala e rotação
 * próprias para CADA sprite do personagem.
 *
 * O registro é exaustivo nos dois eixos de propósito: arma nova ou sprite novo
 * sem posição definida não compila.
 */
export const YVEL_WEAPON_PLACEMENTS: Record<YvelWeapon, YvelWeaponPlacements> =
  {
    withDoubleSwords: DOUBLE_SWORDS_PLACEMENTS,
    withLongSword: LONG_SWORD_PLACEMENTS,
    withAngelBlades: ANGEL_BLADES_PLACEMENTS,
    withPocketKnife: POCKET_KNIFE_PLACEMENTS,
    withKnife: KNIFE_PLACEMENTS,
    withKunais: KUNAIS_PLACEMENTS,
    withAxe: AXE_PLACEMENTS,
    withHammer: HAMMER_PLACEMENTS,
    withScythe: SCYTHE_PLACEMENTS,
    withSpear: SPEAR_PLACEMENTS,
    withStaff: STAFF_PLACEMENTS,
    withPistol: PISTOL_PLACEMENTS,
    withColt: COLT_PLACEMENTS,
    withSniper: SNIPER_PLACEMENTS,
    withBow: BOW_PLACEMENTS,
  };
