import { createEquipmentList } from "@/utils/equipment/createEquipmentList";
import { HELMETS_LOW } from "./helmetsLow";
import { HELMETS_HIGH } from "./helmetsHigh";
import { HELMETS_TOP } from "./helmetsTop";

/**
 * Capacetes — 3 itens por rank (perfis guardião/robusto/ágil de
 * `armorStats`). Sets por rank: aprendiz (r1), reforcado (r5), paladino (r6),
 * rei (r7) e obsidiana (r8); r9 em diante têm set em outros slots.
 */
export const HELMETS = createEquipmentList("helmet", [
  ...HELMETS_LOW,
  ...HELMETS_HIGH,
  ...HELMETS_TOP,
]);
