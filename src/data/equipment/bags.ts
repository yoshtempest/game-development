import { createEquipmentList } from "@/utils/equipment/createEquipmentList";
import { BAGS_LOW } from "./bagsLow";
import { BAGS_HIGH } from "./bagsHigh";
import { BAGS_TOP } from "./bagsTop";

/**
 * Mochilas — 3 por rank, sem status de combate (só espaço de inventário,
 * vindo de `bagBonusSlots`). Rank 9 em diante é infinito: espaço não é poder
 * de combate, então os ranks de topo são variações cosméticas.
 */
export const BAGS = createEquipmentList("bag", [
  ...BAGS_LOW,
  ...BAGS_HIGH,
  ...BAGS_TOP,
]);
