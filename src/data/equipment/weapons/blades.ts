import { createEquipmentList } from "@/utils/equipment/createEquipmentList";
import { BLADES_LOW } from "./bladesLow";
import { BLADES_HIGH } from "./bladesHigh";
import { BLADES_TOP } from "./bladesTop";

/**
 * Lâminas (arma de força) — 3 itens por rank (perfis aco/sangue/cortante
 * de `bladeStats`). Rank 9 tem 18 itens históricos redistribuídos entre os
 * três perfis (antes eram todos idênticos). Set transcendente (r0) mora
 * numa lâmina.
 */
export const BLADES = createEquipmentList("weapon", [
  ...BLADES_LOW,
  ...BLADES_HIGH,
  ...BLADES_TOP,
]);
