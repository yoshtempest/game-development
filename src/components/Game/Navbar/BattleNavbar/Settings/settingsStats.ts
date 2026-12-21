import type { CharacterId } from "@/data/characters/list";
import type { CharactersProgress } from "@/data/characters/defaultProgress";
import type { TitleBonusMap } from "@/utils/types/player/titles";
import type { DamageArmor } from "@/utils/types/battle/damageKind";
import {
  getEquipmentStatsBonus,
  getTotalArmor,
  getTotalShield,
  getTotalUniversalVampirism,
  getTotalVampirism,
  getTotalReflect,
} from "@/gameRules/battle/equipment";
import {
  addArmor,
  getBlockArmor,
  NO_ARMOR,
  scaleArmor,
} from "@/gameRules/battle/damage/armor";
import { getRankMultiplier } from "@/gameRules/rank";
import { buildCharacterStats } from "@/hooks/battle/buildCharacterStats";
import { combatService } from "@/services/combat";
import type { getCharacterElementTypes } from "@/data/types/characterElementTypes";
import { getNpcElementTypes } from "@/data/types/npcElementTypes";

export type SettingsBattleInfo = {
  npcType: string;
  npcLevel: number;
  npcClass: NPCClass;
  npcHp: number;
  npcDamage: number;
  npcArmor: DamageArmor;
};

export type SettingsPlayerStats = {
  maxHp: number;
  strength: number;
  technique: number;
  spirit: number;
  resistance: number;
  tenacity: number;
  armor: DamageArmor;
  shield: number;
  vampirism: number;
  universalVampirism: number;
  reflect: number;
  luckBonus: number;
  maxHpDamageBonus: number;
  trueDamage: number;
};

/**
 * Números do comparativo da tela de configurações de batalha.
 *
 * Reusa `buildCharacterStats` em vez de repetir a fórmula: antes esta tela
 * duplicava a conta de stats e já mostrava valores diferentes da batalha real
 * sempre que uma fonte de bônus era acrescentada.
 */
export function buildSettingsPlayerStats(
  character: CharacterId,
  progress: CharactersProgress,
  getBonus: () => TitleBonusMap,
): SettingsPlayerStats | null {
  const baseChar = progress[character];
  if (!baseChar) return null;

  const equipmentBonus = getEquipmentStatsBonus(character);
  const titleBonus = getBonus();
  const rankMultiplier = getRankMultiplier(baseChar.level);

  const char = buildCharacterStats(
    baseChar,
    equipmentBonus,
    titleBonus,
    rankMultiplier,
  ).stats;

  const { hp, strength, technique, spirit, resistance, tenacity, luck } = char;
  const luckBonus = combatService.getLuckBonus(luck);
  // A armadura do título entra nas DUAS colunas: `armor` legado é a base
  // física e mágica ao mesmo tempo.
  const armor = addArmor(
    getTotalArmor(character, baseChar.stats.resistance),
    scaleArmor(NO_ARMOR, titleBonus.armor),
  );
  const shield = getTotalShield(character) + titleBonus.shield;
  const vampirism = getTotalVampirism(character);
  const universalVampirism = getTotalUniversalVampirism(character);
  const reflect = getTotalReflect(character);
  const maxHp = 90 + hp * 10;
  const maxHpDamage = equipmentBonus.maxHpDamage ?? 0;
  const trueDamage = equipmentBonus.trueDamage ?? 0;
  const maxHpDamageBonus = combatService.calculateMaxHpBonus(
    maxHp,
    maxHpDamage,
  );

  return {
    maxHp,
    strength,
    technique,
    spirit,
    resistance,
    tenacity,
    armor,
    shield,
    vampirism,
    universalVampirism,
    reflect,
    luckBonus,
    maxHpDamageBonus,
    trueDamage,
  };
}

export function computeWinProbability(
  battleInfo: SettingsBattleInfo | null | undefined,
  playerStats: SettingsPlayerStats | null,
  playerElementTypes: ReturnType<typeof getCharacterElementTypes>,
): number | null {
  if (!battleInfo || !playerStats) return null;

  const npcTypes = getNpcElementTypes(battleInfo.npcType);

  const playerElementMultiplier = combatService.getElementMultiplier(
    playerElementTypes,
    npcTypes,
  );
  const npcElementMultiplier = combatService.getElementMultiplier(
    npcTypes,
    playerElementTypes,
  );

  const enemyTotal =
    // Uma coluna só: o comparativo de poder é um número, e a armadura entra
    // pela mais alta das duas (a mesma que o block usa).
    (battleInfo.npcHp +
      battleInfo.npcDamage +
      getBlockArmor(battleInfo.npcArmor)) *
    npcElementMultiplier;
  const playerTotal =
    (playerStats.maxHp +
      playerStats.strength +
      playerStats.technique +
      playerStats.spirit +
      playerStats.resistance +
      playerStats.tenacity +
      getBlockArmor(playerStats.armor) +
      playerStats.shield +
      playerStats.vampirism +
      playerStats.universalVampirism +
      playerStats.reflect +
      playerStats.maxHpDamageBonus +
      playerStats.trueDamage) *
    playerElementMultiplier;
  if (playerTotal + enemyTotal === 0) return 50;
  return Math.round((playerTotal / (playerTotal + enemyTotal)) * 100);
}
