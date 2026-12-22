import { NO_ARMOR } from "@/gameRules/battle/damage/armor";
import type { ElementType } from "@/utils/types/battle/element";
import type { DamageArmor, DamageKind } from "@/utils/types/battle/damageKind";
import type { BaseCharacter, BasePlayer } from "./character";
import {
  applyArmor,
  applyDamage,
  calculateMaxHpBonus,
  calculateNpcDamage,
  calculatePlayerDamage,
  calculateSpecialDamage,
  canNpcAttack,
  canUse,
  getBerserkMultiplier,
  getElementMultiplier,
  getLuckBonus,
  heal,
  rollCrit,
} from "./combatFormulas";
import {
  resolveCombatConfig,
  type CombatServiceConfig,
} from "./combatServiceConfig";

export type { CombatServiceConfig };

/**
 * Regras centrais de combate: dano do player, dano recebido por NPCs,
 * elementos, crítico, sorte e cooldowns. Cada método preserva a fórmula
 * original do jogo; a classe existe para dar um único ponto de entrada
 * (e configurável via constructor) para essas regras.
 */
export class CombatService {
  readonly superEffectiveMultiplier: number;
  readonly notVeryEffectiveMultiplier: number;
  readonly luckK: number;
  readonly normalizeTypingMultiplier: boolean;

  constructor(config: CombatServiceConfig = {}) {
    const resolved = resolveCombatConfig(config);
    this.superEffectiveMultiplier = resolved.superEffectiveMultiplier;
    this.notVeryEffectiveMultiplier = resolved.notVeryEffectiveMultiplier;
    this.luckK = resolved.luckK;
    this.normalizeTypingMultiplier = resolved.normalizeTypingMultiplier;
  }

  // --- Dano do player -------------------------------------------------

  calculatePlayerDamage(
    strength: number,
    playerClass: string | null,
    baseDamageBonus: number = 0,
  ) {
    return calculatePlayerDamage(strength, playerClass, baseDamageBonus);
  }

  /**
   * `specialStat` é Técnica ou Espírito conforme a natureza do special (ver
   * `SPECIAL_DMG_STAT`): o parametro deixou de se chamar `intelligence`
   * porque hoje não existe mais uma stat única de special.
   */
  calculateSpecialDamage(specialStat: number, playerClass: string | null) {
    return calculateSpecialDamage(specialStat, playerClass);
  }

  rollCrit(
    damage: number,
    critRate: number,
  ): { damage: number; type: DamageType } {
    return rollCrit(damage, critRate);
  }

  // --- Dano aplicado a NPCs -------------------------------------------

  /**
   * Ponto único de redução por armadura do jogo. A curva e as invariantes
   * estão documentadas em `combatFormulas.ts`.
   */
  applyArmor(
    damage: number,
    kind: DamageKind,
    armor: DamageArmor = NO_ARMOR,
  ): number {
    return applyArmor(damage, kind, armor);
  }

  calculateDamageToNpc(
    damage: number,
    kind: DamageKind,
    npcArmor: DamageArmor = NO_ARMOR,
  ): number {
    return this.applyArmor(damage, kind, npcArmor);
  }

  getBerserkMultiplier(currentHP: number, maxHP: number): number {
    return getBerserkMultiplier(currentHP, maxHP);
  }

  calculateMaxHpBonus(maxHp: number, maxHpDamage: number): number {
    return calculateMaxHpBonus(maxHp, maxHpDamage);
  }

  // --- Dano recebido pelo player ---------------------------------------

  calculateNpcDamage(
    baseDamage: number,
    kind: DamageKind,
    playerClass: string | null,
    armor: DamageArmor = NO_ARMOR,
  ) {
    return calculateNpcDamage(baseDamage, kind, playerClass, armor);
  }

  canNpcAttack(
    distanceX: number,
    distanceY: number,
    lastAttack: number,
    cooldown: number,
  ): boolean {
    return canNpcAttack(distanceX, distanceY, lastAttack, cooldown);
  }

  // --- Elementos / sorte / cooldown ------------------------------------

  getElementMultiplier(
    attackerTypes: readonly ElementType[],
    defenderTypes: readonly ElementType[],
  ): number {
    return getElementMultiplier(
      attackerTypes,
      defenderTypes,
      this.superEffectiveMultiplier,
      this.notVeryEffectiveMultiplier,
      this.normalizeTypingMultiplier,
    );
  }

  getLuckBonus(totalLuck: number): number {
    return getLuckBonus(totalLuck, this.luckK);
  }

  canUse(lastTime: number, cooldown: number): boolean {
    return canUse(lastTime, cooldown);
  }

  // --- Entidades --------------------------------------------------------

  /** HP resultante de um alvo após dano (imutável). */
  applyDamage<T extends Pick<BaseCharacter, "hp">>(target: T, damage: number) {
    return applyDamage(target, damage);
  }

  /** HP resultante de um alvo após cura, respeitando maxHp (imutável). */
  heal<T extends Pick<BasePlayer, "hp" | "maxHp">>(target: T, amount: number) {
    return heal(target, amount);
  }
}

export const combatService = new CombatService();
