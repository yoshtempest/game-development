import { itemPath } from "@/utils/paths";

import { createItems } from "@/utils/items/createItem";
import { WOODS } from "./profession/woods";
import { ORES } from "./profession/ores";
import { FISHES } from "./profession/fishes";
import { CROPS } from "./profession/crops";
import { WEIGHTS } from "./profession/weights";
import { BAITS } from "./profession/baits";

export const MATERIALS = createItems({
  dharma_sphere: {
    image: itemPath("dharma_sphere.webp"),
    name: "Esfera do Dharma",
    description:
      "Um raio da roda do Mahoraga. Junte as nove para atrair o leme do Dharma.",
    type: "material",
  },
  dharma_wheel: {
    image: itemPath("dharma_wheel.webp"),
    name: "Leme do Dharma",
    description:
      "O leme que gira a cada adaptação do Mahoraga. Megumi saberia o que fazer com ele.",
    type: "material",
  },
  hungry_essence: {
    image: itemPath("hungry_essence.webp"),
    name: "Essência de Morto",
    description: "A essência de um morto-vivo comum. Fraca, mas serve.",
    type: "material",
  },
  goat_horn: {
    image: itemPath("goat_horn.webp"),
    name: "Chifre de Cabra",
    description: "Um chifre retorcido de cabra. Ainda tem um pouco de sangue.",
    type: "material",
  },
  figurant_totem: {
    image: itemPath("figurant_totem.webp"),
    name: "Totem de Figurante",
    description: "Um totem tosco esculpido por figurantes de culto.",
    type: "material",
  },
  rare_scale: {
    image: itemPath("rare_scale.webp"),
    name: "Escama Rara",
    description: "Uma escama brilhante de uma criatura rara. Muito valiosa.",
    type: "material",
  },
  epic_core: {
    image: itemPath("epic_core.webp"),
    name: "Núcleo Épico",
    description: "O núcleo pulsante de um ser épico. Energia pura.",
    type: "material",
  },
  boss_soul: {
    image: itemPath("boss_soul.webp"),
    name: "Alma de Chefão",
    description: "A alma de um chefão derrotado. Poderosa e rara.",
    type: "material",
  },
  legendary_fragment: {
    image: itemPath("legendary_fragment.webp"),
    name: "Fragmento Lendário",
    description: "Um fragmento de poder lendário. Dizem que reúne os sete.",
    type: "material",
  },
  alchemy_flask: {
    image: itemPath("alchemy_flask.webp"),
    name: "Frasco de Alquimia",
    description: "Essência alquímica para evoluir o Caldeirão.",
    type: "material",
  },
  secret_ingredient: {
    image: itemPath("secret_ingredient.webp"),
    name: "Tempero Secreto",
    description: "Tempero raro usado para evoluir a Panela.",
    type: "material",
  },
  prof_mat_lumberjack: {
    image: itemPath("prof_mat_lumberjack.webp"),
    name: "Casca de Carvalho Ancestral",
    description: "Casca valiosa para evoluir o Machado.",
    type: "material",
  },
  prof_mat_farmer: {
    image: itemPath("prof_mat_farmer.webp"),
    name: "Semente Mágica",
    description: "Semente encantada para evoluir a Enxada.",
    type: "material",
  },
  prof_mat_fisher: {
    image: itemPath("prof_mat_fisher.webp"),
    name: "Peixe Dourado",
    description: "Um peixe raro e dourado para evoluir a Vara de Pesca.",
    type: "material",
  },
  prof_mat_butcher: {
    image: itemPath("prof_mat_butcher.webp"),
    name: "Carne Nobre",
    description: "Corte nobre para evoluir o Cutelo.",
    type: "material",
  },
  prof_mat_bodyBuilder: {
    image: itemPath("prof_mat_bodyBuilder.webp"),
    name: "Proteína Extrema",
    description: "Suplemento poderoso para evoluir o Halter.",
    type: "material",
  },
  prof_mat_mechanic: {
    image: itemPath("prof_mat_mechanic.webp"),
    name: "Parafuso Especial",
    description: "Parafuso raro para evoluir a Chave Inglesa.",
    type: "material",
  },
  prof_mat_miner: {
    image: itemPath("prof_mat_miner.webp"),
    name: "Minério Raro",
    description: "Minério valioso para evoluir a Picareta.",
    type: "material",
  },
  ...WOODS,
  ...ORES,
  ...FISHES,
  ...WEIGHTS,
  ...CROPS,
  ...BAITS,
} as const);
