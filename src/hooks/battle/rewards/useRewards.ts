import type { Props } from "./types";
import { usePlayer } from "@/contexts/PlayerContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { usePetProgress } from "@/contexts/Progress/PetProgressContext";
import { useEquipment } from "@/contexts/Navbar/EquipmentContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { useSettings } from "@/hooks/settings/useSetting";
import { useFlags } from "@/contexts/FlagContext";
import { useTitles } from "@/contexts/Navbar/TitleContext";
import { calculateXP } from "@/gameRules/battle/calculateXp";
import {
  PET_XP_MULTIPLIER,
  petStarsFromEnhance,
} from "@/data/characters/pets/petProgress";
import { getSelectableCharacters } from "@/gameRules/menu/selectableCharacters";
import { distributeSharedXp } from "@/gameRules/rewards/sharedXp";
import { buildLootBags } from "@/gameRules/battle/loot/buildLootBags";
import type { SkillBonus } from "@/gameRules/battle/skillBonus";
import { getCoinReward } from "@/data/battle/lootbags";
import type { LootBagContents } from "@/utils/types/battle/loot";

import {
  collectCardDrop,
  collectChestAndKeyDrops,
  collectDharmaDrop,
  collectEquipmentDrops,
  collectMaterialDrops,
  collectPetDrop,
} from "./collectors";

export type { EquipmentDropInfo };

export function useBattleRewards({
  npcClass,
  npcLevel,
  npcType,
  luckBonus,
  isAlfa = false,
}: Props) {
  const { player } = usePlayer();
  const { progress, addXP, addCoins, addHyperCoins } = useCharacterProgress();
  const { addPetXP, registerPetBattleWin } = usePetProgress();
  const { getEquippedInfo, addDrop } = useEquipment();
  const { addItem, items: inventoryItems } = useInventory();
  const { progressDailyWeekly } = useQuests();
  const { sharedXp } = useSettings();
  const { hasFlag } = useFlags();
  const { getPetDropBonus } = useTitles();

  const xpReward = (calculateXP(npcLevel, npcClass) ?? 0) * (isAlfa ? 3 : 1);
  const coinReward: number = getCoinReward(npcClass, npcLevel);
  const dropRolls = isAlfa ? 2 : 1;

  const collectorDeps = {
    npcClass,
    npcType,
    character: player.character,
    dropRolls,
    luckBonus,
    petDropBonus: getPetDropBonus(),
    inventoryItems,
  };

  function giveXp(amount: number) {
    if (sharedXp) {
      const unlocked = getSelectableCharacters({ hasFlag, progress });
      const distribution = distributeSharedXp(
        amount,
        player.character,
        unlocked,
      );
      for (const [character, xp] of Object.entries(distribution)) {
        if (xp > 0) addXP(character as CharacterId, xp);
      }
      return;
    }

    addXP(player.character, amount);
  }

  function getXpWithBonus(bonus: SkillBonus | null): number {
    return Math.round(xpReward * (1 + (bonus?.ratio ?? 0)));
  }

  /**
   * XP do pet equipado na vitória. Também conta a vitória para a afinidade
   * (#74): só aqui, e não em `giveSummonRewards`, para matar summon não
   * inflar a afinidade dentro de uma única luta.
   */
  function givePetXp() {
    const petInfo = getEquippedInfo(player.character, "pet");
    if (!petInfo) return;
    registerPetBattleWin(petInfo.id);
    const petXpAmount = Math.floor(xpReward * PET_XP_MULTIPLIER);
    if (petXpAmount > 0)
      addPetXP(petInfo.id, petStarsFromEnhance(petInfo.enhance), petXpAmount);
  }

  /**
   * Concede XP/pet XP na hora e rola o loot da batalha em lootbags (sem
   * mutar inventário/coleção ainda). A concessão acontece quando o jogador
   * coleta cada lootbag (ou no fim da janela via `grantLootBag`).
   *
   * O bônus de habilidade é só do personagem: o pet recebe o XP normal.
   */
  function prepareBattleLoot(bonus: SkillBonus | null): LootBagContents[] {
    giveXp(getXpWithBonus(bonus));
    givePetXp();

    const noopAddItem = () => false;
    const noopAddDrop = () => {};

    const equipmentDrops = collectEquipmentDrops(collectorDeps, noopAddDrop);
    const itemDrops = collectMaterialDrops(collectorDeps, noopAddItem);
    const { chestDrop, keyDrop } = collectChestAndKeyDrops(collectorDeps, noopAddItem);

    const petDrop = collectPetDrop(collectorDeps, noopAddDrop);
    if (petDrop) equipmentDrops.push(petDrop);

    const cardDrop = collectCardDrop(collectorDeps, noopAddItem);
    if (cardDrop) itemDrops.push(cardDrop);

    const dharmaDrop = collectDharmaDrop(collectorDeps);
    if (dharmaDrop) itemDrops.push(dharmaDrop);

    return buildLootBags({
      npcClass,
      coinReward,
      itemDrops,
      equipmentDrops,
      chestDrop,
      keyDrop,
    });
  }

  /** Concede o conteúdo de uma lootbag ao inventário/coleção/progresso. */
  function grantLootBag(contents: LootBagContents) {
    if (contents.coins > 0) addCoins(player.character, contents.coins);
    if (contents.hyperCoins > 0)
      addHyperCoins(player.character, contents.hyperCoins);

    for (const drop of contents.equipmentDrops) {
      addDrop(player.character, drop.id, drop.enhance);
    }

    for (const item of contents.itemDrops) {
      addItem({ id: item.id, qty: item.qty });
    }

    if (contents.chestDrop) addItem({ id: contents.chestDrop.id });
    if (contents.keyDrop) addItem({ id: contents.keyDrop.id });

    if (contents.itemDrops.length > 0) {
      progressDailyWeekly("collect_material", contents.itemDrops.length);
      for (const drop of contents.itemDrops) {
        if (drop.id === "hungry_essence")
          progressDailyWeekly("collect_hungry_essence", drop.qty);
        else if (drop.id === "goat_horn")
          progressDailyWeekly("collect_goat_horn", drop.qty);
      }
    }
  }

  function giveSummonRewards(npcClass: NPCClass) {
    const xp = calculateXP(npcLevel, npcClass) ?? 0;
    const coins = getCoinReward(npcClass, npcLevel);

    addXP(player.character, xp);
    addCoins(player.character, coins);

    const petInfo = getEquippedInfo(player.character, "pet");
    if (petInfo) {
      const petXpAmount = Math.floor(xp * PET_XP_MULTIPLIER);
      if (petXpAmount > 0)
        addPetXP(petInfo.id, petStarsFromEnhance(petInfo.enhance), petXpAmount);
    }
  }

  return {
    xpReward,
    coinReward,
    getXpWithBonus,
    prepareBattleLoot,
    grantLootBag,
    giveSummonRewards,
  };
}
