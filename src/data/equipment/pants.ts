import { createEquipmentList } from "@/utils/equipment/createEquipmentList";
import { PANTS_LOW } from "./pantsLow";
import { PANTS_HIGH } from "./pantsHigh";
import { PANTS_TOP } from "./pantsTop";

/**
 * Calças/grevas — 3 itens por rank (guardião/robusto/ágil). Sets por rank:
 * aprendiz (r1), andarilho (r2), cruzado (r4), reforcado (r5), rei (r7),
 * lendário (r9), transcendente (r0) e divino (EX).
 */
export const PANTS = createEquipmentList("pants", [
  ...PANTS_LOW,
  ...PANTS_HIGH,
  ...PANTS_TOP,
]);
