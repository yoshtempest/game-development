import { createEquipmentList } from "@/utils/equipment/createEquipmentList";
import { BOOTS_LOW } from "./bootsLow";
import { BOOTS_HIGH } from "./bootsHigh";
import { BOOTS_TOP } from "./bootsTop";

/**
 * Botas — 3 itens por rank (guardião/robusto/ágil). Sets por rank: andarilho
 * (r2), sentinela (r3), paladino (r6), rei (r7) e lendário (r9).
 */
export const BOOTS = createEquipmentList("boots", [
  ...BOOTS_LOW,
  ...BOOTS_HIGH,
  ...BOOTS_TOP,
]);
