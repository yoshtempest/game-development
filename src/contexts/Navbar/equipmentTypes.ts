import type {
  Equipment,
  EquipmentBonus,
  EquippedItemInfo,
} from "@/utils/types/player/equipment";
import type {
  ProfessionWeaponConfig,
  ProfessionWeaponTierId,
} from "@/data/professions/weapons";

export type EquipmentContextType = {
  /**
   * Token opaco que troca de identidade a cada mutação de equipamento.
   *
   * Existe para quem lê equipamento por função que vai ao storage em vez
   * de pelo estado do contexto (`gameRules/battle/equipment`): sem uma
   * dependência que mude, o `useMemo` desses consumidores nunca invalida
   * e o resultado congela até o personagem trocar.
   */
  equipmentRevision: object;
  getEquippedItem: (
    character: CharacterId,
    slot: EquipmentSlot,
  ) => Equipment | null;
  getEquippedInfo: (
    character: CharacterId,
    slot: EquipmentSlot,
  ) => EquippedItemInfo | null;
  getEquippedAccessories: (character: CharacterId) => EquippedItemInfo[];
  /**
   * O tipo vem de `EquipmentBonus` em vez de uma lista escrita à mão: essa
   * assinatura já divergiu do shape real quando `intelligence` virou
   * `technique`/`spirit`, e nada reclamou porque o compilador comparava a
   * assinatura com ela mesma.
   */
  getTotalBonus: (character: CharacterId) => EquipmentBonus;
  getCollection: (character: CharacterId) => Record<string, number>;
  getQuantityTotal: (character: CharacterId, id: EquipmentId) => number;
  getQuantity: (
    character: CharacterId,
    id: EquipmentId,
    enhance: number,
  ) => number;
  isOwned: (character: CharacterId, id: EquipmentId) => boolean;
  /** Como `isOwned`, mas conta o pet equipado, que sai da coleção. */
  isPetOwned: (character: CharacterId, id: EquipmentId) => boolean;
  equip: (character: CharacterId, id: EquipmentId, enhance?: number) => void;
  unequip: (character: CharacterId, slot: EquipmentSlot) => void;
  unequipAccessoryAtIndex: (character: CharacterId, index: number) => void;
  addDrop: (character: CharacterId, id: EquipmentId, enhance?: number) => void;
  fusePets: (
    character: CharacterId,
    petId: EquipmentId,
    stars: number,
  ) => boolean;
  /** Grava uma carta na peça; não gasta a carta da mochila. */
  enchantWithCard: (
    character: CharacterId,
    id: EquipmentId,
    cardNpc: string,
  ) => boolean;
  upgradeProfessionWeapon: (
    character: CharacterId,
    config: ProfessionWeaponConfig,
    fromTier: ProfessionWeaponTierId,
    toTier: ProfessionWeaponTierId,
  ) => boolean;
  newlyUnlockedPetIds: string[];
  acknowledgePets: (ids: string[]) => void;
};
