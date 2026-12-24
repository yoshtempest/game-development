import {
  ELEMENT_STRONG_AGAINST,
  ELEMENT_WEAK_AGAINST,
} from "@/data/types/elementChart";
import { CLASS_DAMAGE_MODIFIER } from "@/gameRules/battle/classes";
import { getArmorFor, NO_ARMOR } from "@/gameRules/battle/damage/armor";
import type { ElementType } from "@/utils/types/battle/element";
import type { DamageArmor, DamageKind } from "@/utils/types/battle/damageKind";
import type { BaseCharacter, BasePlayer } from "./character";

/**
 * Fórmulas puras de combate. Ficam fora da classe para serem reutilizáveis e
 * testáveis; a classe apenas injeta a configuração. Nenhuma fórmula muda em
 * relação à implementação original.
 */

/** Dano do ataque básico: força mais bônus, com o ajuste de classe. */
export function calculatePlayerDamage(
  strength: number,
  playerClass: string | null,
  baseDamageBonus: number = 0,
): number {
  let dmg = 12 + strength + baseDamageBonus;
  if (playerClass === "amostradinho") {
    dmg *= CLASS_DAMAGE_MODIFIER.amostradinho;
  }
  return Math.round(dmg);
}

/** Dano do special: usa Técnica ou Espírito conforme a natureza do golpe. */
export function calculateSpecialDamage(
  specialStat: number,
  playerClass: string | null,
): number {
  let dmg = 18 + specialStat * 3;
  if (playerClass === "amostradinho") {
    dmg *= CLASS_DAMAGE_MODIFIER.amostradinho;
  }
  return Math.round(dmg);
}

export function rollCrit(
  damage: number,
  critRate: number,
): { damage: number; type: DamageType } {
  if (Math.random() * 100 < critRate) {
    return { damage: damage * 2, type: "crit" };
  }
  return { damage, type: "player" };
}

/**
 * Ponto único de redução por armadura do jogo.
 *
 * A curva é hiperbólica e saturante (`dmg * 100 / (100 + armadura)`): 100 de
 * armadura corta pela metade, 400 deixa um quinto. O que decide *qual*
 * armadura entra é a natureza do golpe — `physical` e `magical` caem em
 * colunas distintas, `true` não cai em nenhuma e sai ileso.
 *
 * Qualquer caminho de dano que reduza armadura por conta própria está errado:
 * era exatamente isso que mantinha o funil do summon com uma cópia da fórmula.
 *
 * Omitido o arredondamento de propósito. Aqui ele zerava o jogo: com armadura
 * 400 o dano 1 vira 0.2 e arredondava para 0 — golpe conectado que não tirava
 * nada e não era adiado para depois. A fração precisa atravessar o funil para
 * o chamador acumular (ver `damage/minDamage.ts`).
 */
export function applyArmor(
  damage: number,
  kind: DamageKind,
  armor: DamageArmor = NO_ARMOR,
): number {
  const value = getArmorFor(kind, armor);
  if (value <= 0) return damage;
  return (damage * 100) / (100 + value);
}

export function getBerserkMultiplier(currentHP: number, maxHP: number): number {
  const ratio = Math.max(currentHP / maxHP, 0.1);
  return 1 + (1 - ratio) / 0.9;
}

export function calculateMaxHpBonus(
  maxHp: number,
  maxHpDamage: number,
): number {
  if (maxHpDamage <= 0) return 0;
  return Math.round((maxHp * maxHpDamage) / 100);
}

export function calculateNpcDamage(
  baseDamage: number,
  kind: DamageKind,
  playerClass: string | null,
  armor: DamageArmor = NO_ARMOR,
  applyArmorFn: typeof applyArmor = applyArmor,
): number {
  let dmg = applyArmorFn(baseDamage, kind, armor);
  if (playerClass === "idiota") {
    dmg *= CLASS_DAMAGE_MODIFIER.idiota;
  }
  return dmg;
}

export function canNpcAttack(
  distanceX: number,
  distanceY: number,
  lastAttack: number,
  cooldown: number,
): boolean {
  return (
    distanceX <= 20 && distanceY <= 39 && Date.now() - lastAttack > cooldown
  );
}

/**
 * Multiplicador elemental entre duas criaturas.
 *
 * Cada par (atacante × defensor) contribui `superEffective` ou
 * `notVeryEffective`. Com multi-tipagem o produto cru dispara — 3 colunas
 * fortes dão `1.5³ = 3.375×` — então, por padrão, o resultado passa por média
 * geométrica sobre os pares avaliados. O efeito continua sendo "elemento forte
 * ajuda, elemento fraco atrapalha", mas a vantagem não escala com quantas
 * tipagens a criatura tem: ela paga em **alcance** (contra 1 coluna é o dobro do
 * valor), não em **potência**.
 */
export function getElementMultiplier(
  attackerTypes: readonly ElementType[],
  defenderTypes: readonly ElementType[],
  superEffectiveMultiplier: number,
  notVeryEffectiveMultiplier: number,
  normalizeTypingMultiplier: boolean,
): number {
  let multiplier = 1;
  let pairs = 0;

  for (const attacker of attackerTypes) {
    for (const defender of defenderTypes) {
      pairs += 1;
      if (ELEMENT_STRONG_AGAINST[attacker].includes(defender)) {
        multiplier *= superEffectiveMultiplier;
      } else if (ELEMENT_WEAK_AGAINST[attacker].includes(defender)) {
        multiplier *= notVeryEffectiveMultiplier;
      }
    }
  }

  if (!normalizeTypingMultiplier || pairs <= 1) return multiplier;
  return Math.pow(multiplier, 1 / pairs);
}

export function getLuckBonus(totalLuck: number, luckK: number): number {
  if (totalLuck <= 0) return 0;
  return totalLuck / (totalLuck + luckK);
}

export function canUse(lastTime: number, cooldown: number): boolean {
  return Date.now() - lastTime >= cooldown;
}

/** HP resultante de um alvo após dano (imutável). */
export function applyDamage<T extends Pick<BaseCharacter, "hp">>(
  target: T,
  damage: number,
) {
  return { ...target, hp: Math.max(0, target.hp - damage) };
}

/** HP resultante de um alvo após cura, respeitando maxHp (imutável). */
export function heal<T extends Pick<BasePlayer, "hp" | "maxHp">>(
  target: T,
  amount: number,
) {
  return { ...target, hp: Math.min(target.maxHp, target.hp + amount) };
}
