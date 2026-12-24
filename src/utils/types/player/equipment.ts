export type EquipmentSlot =
  | "weapon"
  | "helmet"
  | "chestplate"
  | "pants"
  | "boots"
  | "accessory"
  | "bag"
  | "pet";

export type EquipmentRank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 0 | "EX";

export type EquipmentStats = StatBlock;

/**
 * Bônus somado dos stats de todo o equipamento. A armadura fica de fora
 * (as três colunas) porque não passa por aqui: ela é somada em
 * `getTotalArmor`, que precisa separar física e mágica.
 */
export type EquipmentBonus = Omit<
  StatBlock,
  "armor" | "physicalArmor" | "magicalArmor"
>;

/**
 * Forma bruta usada pelos arquivos de dados em `src/data/equipment/`.
 * `id` é `string` aqui; a union fechada `EquipmentId` é derivada do
 * banco montado em `src/data/equipment/index.ts`.
 */
export type EquipmentDef = {
  id: string;
  name: string;
  slot: EquipmentSlot;
  rank: EquipmentRank;
  stats: Partial<EquipmentStats>;
  bonusSlots?: number;
  set?: string;
  craftOnly?: boolean;
  class?: string;
};

export type Equipment = EquipmentDef & { id: EquipmentId };

export type EquippedItemInfo = {
  id: EquipmentId;
  enhance: number;
  /** NPC da carta gravada na peça; preenchido na leitura, não no save. */
  card?: string;
};

export type EquippedItems = {
  weapon: EquippedItemInfo | null;
  helmet: EquippedItemInfo | null;
  chestplate: EquippedItemInfo | null;
  pants: EquippedItemInfo | null;
  boots: EquippedItemInfo | null;
  bag: EquippedItemInfo | null;
  pet: EquippedItemInfo | null;
  accessory: EquippedItemInfo | null;
  accessories: EquippedItemInfo[];
};
