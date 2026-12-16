import { createEquipmentList } from "@/utils/equipment/createEquipmentList";
import { BOWS_LOW } from "./bowsLow";
import { BOWS_HIGH } from "./bowsHigh";
import { BOWS_TOP } from "./bowsTop";

/**
 * Arcos (arma de técnica) — 3 itens por rank (perfis longo/pontaria/
 * perfurante de `bowStats`). Antes só existiam dois arcos de rank 3.
 */
export const BOWS = createEquipmentList("weapon", [
  ...BOWS_LOW,
  ...BOWS_HIGH,
  ...BOWS_TOP,
]);
