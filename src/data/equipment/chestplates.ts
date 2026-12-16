import { createEquipmentList } from "@/utils/equipment/createEquipmentList";
import { CHESTPLATES_LOW } from "./chestplatesLow";
import { CHESTPLATES_HIGH } from "./chestplatesHigh";
import { CHESTPLATES_TOP } from "./chestplatesTop";

/**
 * Coletes/armaduras — 3 itens por rank (guardião/robusto/ágil). Sets por
 * rank: aprendiz (r1), reforcado (r5), cruzado (r4), obsidiana (r8) e
 * lendário/divino/transcendente nos ranks de topo.
 */
export const CHESTPLATES = createEquipmentList("chestplate", [
  ...CHESTPLATES_LOW,
  ...CHESTPLATES_HIGH,
  ...CHESTPLATES_TOP,
]);
