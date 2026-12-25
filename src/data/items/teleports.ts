import { itemPath } from "@/utils/paths";

import { createMaps } from "@/utils/items/createItem";

export const TELEPORTS = createMaps({
  good_powder: {
    image: itemPath("good_powder.webp"),
    name: "Pó do bom",
    description: "Um pó brilhante e cheiroso. Dizem que causa alucinações.",
    type: "teleport",
  },
  portalGun: {
    image: itemPath("portalGun.webp"),
    name: "Portal Gun",
    description:
      "Abre um portal para qualquer lugar em que você já esteve, na direção em que você está olhando.",
    type: "teleport",
  },
} as const);
