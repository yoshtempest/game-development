import { createLevels } from "@/utils/professions/createLevel";

/**
 * Colheitas do Agricultor (issue #136), uma a cada 5 níveis. Toda colheita
 * rende o produto (`commonId`) e a sobra (`seedId`); a forma rara é sorteada.
 */
export type CropLevel = {
  cropLevel: number;
  commonId: ItemId;
  seedId: ItemId;
  rareId: ItemId;
  /** XP base da colheita (antes do ajuste por nível). */
  xp: number;
  /** Chance de dropar a forma rara (0-1). */
  rareChance: number;
};

type CropEntry = Omit<CropLevel, "cropLevel" | "xp"> & { level: number };

export const CROP_LEVELS: CropLevel[] = createLevels<"cropLevel", CropEntry>("cropLevel", [
  {
    level: 0,
    commonId: "wheat_straw",
    seedId: "wheat_grain",
    rareId: "golden_wheat_grain",
    rareChance: 0.05,
  },
  {
    level: 5,
    commonId: "artichoke",
    seedId: "artichoke_seed",
    rareId: "amakna_truffle",
    rareChance: 0.05,
  },
  {
    level: 10,
    commonId: "tuberbulb",
    seedId: "tuberbulb_seed",
    rareId: "stingy_bulb",
    rareChance: 0.05,
  },
  {
    level: 15,
    commonId: "barley_straw",
    seedId: "barley_grain",
    rareId: "cheh",
    rareChance: 0.05,
  },
  {
    level: 20,
    commonId: "cawwot",
    seedId: "cawwot_seed",
    rareId: "magic_cawwot",
    rareChance: 0.06,
  },
  {
    level: 25,
    commonId: "babbage",
    seedId: "babbage_seed",
    rareId: "chillberg_island_babbage",
    rareChance: 0.06,
  },
  {
    level: 30,
    commonId: "oat_straw",
    seedId: "oat_grain",
    rareId: "spectacular_oats",
    rareChance: 0.06,
  },
  {
    level: 35,
    commonId: "melon",
    seedId: "melon_seed",
    rareId: "honey_melon",
    rareChance: 0.06,
  },
  {
    level: 40,
    commonId: "rye_fiber",
    seedId: "rye_grain",
    rareId: "why_rye",
    rareChance: 0.07,
  },
  {
    level: 45,
    commonId: "mottled_mushroom",
    seedId: "mottled_mushroom_spores",
    rareId: "not_mushroom",
    rareChance: 0.07,
  },
  {
    level: 50,
    commonId: "vanilla_rice",
    seedId: "vanilla_rice_grain",
    rareId: "lenald_rice",
    rareChance: 0.07,
  },
  {
    level: 55,
    commonId: "golden_makafe",
    seedId: "makoffee_seed",
    rareId: "rare_golden_makafe",
    rareChance: 0.07,
  },
  {
    level: 60,
    commonId: "corn",
    seedId: "corn_seed",
    rareId: "abundant_corn",
    rareChance: 0.08,
  },
  {
    level: 65,
    commonId: "watermelon",
    seedId: "watermelon_seed",
    rareId: "abundant_watermelon",
    rareChance: 0.08,
  },
  {
    level: 70,
    commonId: "beans",
    seedId: "bean_seed",
    rareId: "bean_yo",
    rareChance: 0.08,
  },
  {
    level: 75,
    commonId: "desert_truffle",
    seedId: "desert_truffle_seed",
    rareId: "rare_desert_truffle",
    rareChance: 0.08,
  },
  {
    level: 80,
    commonId: "black_cawwot",
    seedId: "black_cawwot_seed",
    rareId: "black_wadish",
    rareChance: 0.09,
  },
  {
    level: 85,
    commonId: "mushray",
    seedId: "mushray_seed",
    rareId: "all_mushray",
    rareChance: 0.09,
  },
  {
    level: 90,
    commonId: "sunflower",
    seedId: "sunflower_seed",
    rareId: "ancestral_sunflower",
    rareChance: 0.09,
  },
  {
    level: 95,
    commonId: "jollyflower",
    seedId: "jollyflower_seed",
    rareId: "rare_jollyflower",
    rareChance: 0.09,
  },
  {
    level: 100,
    commonId: "strawberry",
    seedId: "strawberry_seed",
    rareId: "legendary_strawberry",
    rareChance: 0.10,
  },
  {
    level: 105,
    commonId: "pumpkin",
    seedId: "pumpkin_seed",
    rareId: "pumpkininin",
    rareChance: 0.10,
  },
  {
    level: 110,
    commonId: "bitter_maniok",
    seedId: "maniok_seed",
    rareId: "sweet_maniok",
    rareChance: 0.10,
  },
  {
    level: 115,
    commonId: "palm",
    seedId: "palm_cane_seed",
    rareId: "golden_palm",
    rareChance: 0.10,
  },
  {
    level: 120,
    commonId: "sweat_jute_fiber",
    seedId: "jutey_seed",
    rareId: "luminous_jute",
    rareChance: 0.11,
  },
  {
    level: 125,
    commonId: "twisted_rump_chilli",
    seedId: "chili_seed",
    rareId: "chaos_chili",
    rareChance: 0.11,
  },
  {
    level: 130,
    commonId: "iced_cranberry",
    seedId: "iced_cranberry_seed",
    rareId: "burning_cranberry",
    rareChance: 0.11,
  },
  {
    level: 135,
    commonId: "hactus",
    seedId: "hactus_seed",
    rareId: "rare_hactus",
    rareChance: 0.11,
  },
  {
    level: 140,
    commonId: "demon_fruit",
    seedId: "demon_fruit_seed",
    rareId: "flexifruit",
    rareChance: 0.12,
  },
  {
    level: 145,
    commonId: "evil_bean",
    seedId: "evil_bean_seed",
    rareId: "rare_evil_bean",
    rareChance: 0.12,
  },
  {
    level: 150,
    commonId: "bloodiflower",
    seedId: "bloodiflower_seed",
    rareId: "bloodiflortune",
    rareChance: 0.12,
  },
  {
    level: 155,
    commonId: "grambo_root",
    seedId: "grambo_root_seed",
    rareId: "bitter_root",
    rareChance: 0.12,
  },
]);

/** A melhor planta que um Agricultor deste nível sabe colher. */
export function getBestCrop(farmerLevel: number): CropLevel | undefined {
  return CROP_LEVELS.filter((crop) => crop.cropLevel <= farmerLevel).at(-1);
}
