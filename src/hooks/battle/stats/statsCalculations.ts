import type { CharacterId } from "@/data/characters/list";
import {
  getEquipmentStatsBonus,
  getTotalArmor,
  getWeaponCritRate,
} from "@/gameRules/battle/equipment";
import { addArmor, scaleArmor } from "@/gameRules/battle/damage/armor";
import type { DamageArmor } from "@/utils/types/battle/damageKind";
import type { VampirismStats } from "@/gameRules/battle/vampirism/applyVampirism";
import { getNpcStats } from "@/gameRules/npc/npcStats";

/** Lê o bundle de equipamento uma vez (stats, crit da arma e armadura base). */
export function getBattleEquipmentBundle(
  character: CharacterId,
  baseResistance: number,
) {
  return {
    bonus: getEquipmentStatsBonus(character),
    weaponCritRate: getWeaponCritRate(character),
    armor: getTotalArmor(character, baseResistance),
  };
}

export function buildBattleVampirism(
  equipmentBonus: ReturnType<typeof getEquipmentStatsBonus>,
): VampirismStats {
  return {
    vampirism: equipmentBonus.vampirism,
    universalVampirism: equipmentBonus.universalVampirism,
  };
}

export function buildTotalBattleArmor(
  equipmentArmor: DamageArmor,
  titleArmor: number,
): DamageArmor {
  return addArmor(equipmentArmor, {
    physical: titleArmor,
    magical: titleArmor,
  });
}

export function calculatePlayerMaxHp(statsHp: number): number {
  return 90 + statsHp * 10;
}

export function calculateNpcArmor(
  npcLevel: number,
  npcClass: NPCClass,
  difficulty: NpcDifficulty,
  npcStatMultiplier: number,
  npcType: string,
  npcPhase: number,
  npcArmorBonus: number,
): DamageArmor {
  const stats = getNpcStats(
    npcLevel,
    npcClass,
    difficulty,
    npcStatMultiplier,
    npcType,
  );
  // A fase 2 engrossa o boss nas duas colunas; o buff de armadura do goat
  // também, senão ele protegeria só de um tipo de golpe.
  const phaseArmor = scaleArmor(stats.armor, npcPhase === 2 ? 1.5 : 1);
  return addArmor(phaseArmor, {
    physical: npcArmorBonus,
    magical: npcArmorBonus,
  });
}
