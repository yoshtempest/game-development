import { itemPath, manaPotionPath, xpPotionPath } from "@/utils/paths";

import { createPotions } from "@/utils/items/createItem";

export const POTIONS = createPotions({
  xp_potion_common: {
    image: xpPotionPath("common.webp"),
    name: "Danonão Comum",
    description: "Multiplica o XP ganho em 1.5x por 5 minutos.",
    type: "consumable",
  },
  xp_potion_rare: {
    image: xpPotionPath("rare.webp"),
    name: "Danonão Raro",
    description: "Multiplica o XP ganho em 1.75x por 10 minutos.",
    type: "consumable",
  },
  xp_potion_epic: {
    image: xpPotionPath("epic.webp"),
    name: "Danonão Normal",
    description: "Multiplica o XP ganho em 2x por 15 minutos.",
    type: "consumable",
  },
  xp_potion_boss: {
    image: xpPotionPath("boss.webp"),
    name: "Danonão Forte",
    description: "Multiplica o XP ganho em 2.5x por 20 minutos.",
    type: "consumable",
  },
  xp_potion_legendary: {
    image: xpPotionPath("legendary.webp"),
    name: "Danonão Grosso",
    description: "Multiplica o XP ganho em 3x por 30 minutos.",
    type: "consumable",
  },
  mana_potion_small: {
    image: manaPotionPath("small.webp"),
    name: "Poção de Mana",
    description: "Poção azul restauradora. Recupera 50 de mana em batalha.",
    type: "consumable",
  },
  mana_potion_great: {
    image: manaPotionPath("great.webp"),
    name: "Poção de Mana Grande",
    description: "Poção de mana reforçada. Recupera 100 de mana em batalha.",
    type: "consumable",
  },
  healing_potion: {
    image: itemPath("healingPotion.webp"),
    name: "Poção de Cura",
    description:
      "Poção vermelha. Recupera 30% da vida máxima, em batalha ou explorando.",
    type: "consumable",
  },
  // Versão lendária da poção de cura (issue #519).
  semente_dos_deuses: {
    image: itemPath("sementeDosDeuses.webp"),
    name: "Semente dos Deuses",
    description:
      "Uma única semente fecha qualquer ferida. Recupera toda a vida, em batalha ou explorando.",
    type: "consumable",
  },
  assopra: {
    image: itemPath("assopra.webp"),
    name: "Assopra",
    description:
      "Um sopro gelado na ferida. Cura queimadura e dá imunidade a ela por 60s.",
    type: "consumable",
  },
  cha_camomila: {
    image: itemPath("chaCamomila.webp"),
    name: "Chá de Camomila",
    description:
      "Chá quentinho que acalma o estômago. Cura veneno e dá imunidade a ele por 60s.",
    type: "consumable",
  },
  beterraba: {
    image: itemPath("beterraba.webp"),
    name: "Beterraba",
    description:
      "Repõe o sangue. Cura sangramento e dá imunidade a ele por 60s.",
    type: "consumable",
  },
  freeze_resistance: {
    image: itemPath("freezeResistance.webp"),
    name: "Poção Anticongelante",
    description:
      "Esquenta por dentro. Cura congelamento e dá imunidade a ele por 60s.",
    type: "consumable",
  },
  paralyze_resistance: {
    image: itemPath("paralyzeResistance.webp"),
    name: "Poção Antiparalisia",
    description:
      "Solta os músculos. Cura paralisia e dá imunidade a ela por 60s.",
    type: "consumable",
  },
  all_resistance: {
    image: itemPath("allResistance.webp"),
    name: "Poção Panaceia",
    description:
      "Remédio para tudo. Cura todos os status e dá imunidade a eles por 60s.",
    type: "consumable",
  },
} as const);
