import { createEquipmentList } from "@/utils/equipment/createEquipmentList";
import { STAFFS_LOW } from "./staffsLow";
import { STAFFS_HIGH } from "./staffsHigh";
import { STAFFS_TOP } from "./staffsTop";

/**
 * Cajados (arma de espírito + escudo) — 3 itens por rank (perfis
 * runico/real/ancestral de `staffStats`). A linha "Cajado ..." mantém
 * `class: "arma"` como nos dados antigos.
 *
 * Os outliers antigos (Varinha das Varinhas e Cajado de odin, com
 * espírito 30 e dano verdadeiro 10) foram rebalanceados para a curva.
 */
export const STAFFS = createEquipmentList("weapon", [
  ...STAFFS_LOW,
  ...STAFFS_HIGH,
  ...STAFFS_TOP,
]);
