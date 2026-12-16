import { createEquipmentList } from "@/utils/equipment/createEquipmentList";
import { ACCESSORIES_LOW } from "./accessoriesLow";
import { ACCESSORIES_HIGH } from "./accessoriesHigh";
import { ACCESSORIES_TOP } from "./accessoriesTop";

/**
 * Acessórios — 3 itens por rank (perfis guerreiro/arcano/nomade de
 * `accessoryStats`). Sets por rank: andarilho (r2), cruzado (r4), paladino
 * (r6), rei (r7), obsidiana (r8), lendário (r9), transcendente (r0) e
 * divino (EX).
 */
export const ACCESSORIES = createEquipmentList("accessory", [
  ...ACCESSORIES_LOW,
  ...ACCESSORIES_HIGH,
  ...ACCESSORIES_TOP,
]);
