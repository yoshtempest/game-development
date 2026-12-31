import { itemPath } from "@/utils/paths";

import { createItems } from "@/utils/items/createItem";

export const COMMON = createItems({
  aura_letter: {
    image: itemPath("aura_letter.webp"),
    name: "Carta de muita aura",
    description:
      "Uma carta com uma aura misteriosa. Melhor não ler em voz alta.",
    type: "none",
  },
  package_01: {
    image: itemPath("package_01.webp"),
    name: "Embalagem com surpresinha",
    description: "Um pacote suspeito. Quem sabe o que tem dentro?",
    type: "none",
  },
  desired_gear: {
    image: itemPath("desired_gear.webp"),
    name: "Peça desejada",
    description: "Era essa a peça que o Jailson queria?",
    type: "none",
  },
  orange_juice: {
    image: itemPath("orange_juice.webp"),
    name: "Suco de laranja",
    description:
      "Suco natural, geladinho. Refrescante. Perfeito para relaxar...",
    type: "none",
  },
  sausage: {
    image: itemPath("sausage.webp"),
    name: "Linguição Grosso",
    description: "Uma linguiça enorme e suculenta. Dá até água na boca.",
    type: "none",
  },
  foodPlate: {
    image: itemPath("foodPlate.webp"),
    name: "Prato de comida",
    description: "Um prato com arroz e bode, tudo que precisa.",
    type: "none",
  },
  spoiledFoodPlate: {
    image: itemPath("spoiledFoodPlate.webp"),
    name: "Prato de comida estragada",
    description: "A comida aparenta estar estragada, que pena em.",
    type: "none",
  },
  suspect_milk: {
    image: itemPath("suspect_milk.webp"),
    name: "Leite Bovino",
    description: "Um leite suspeito. Venceu mês passado.",
    type: "none",
  },
  skool: {
    image: itemPath("skool.webp"),
    name: "Latinha de Cerveja",
    description: "Uma Skool gelada. Não é a melhor, mas quebra o galho.",
    type: "none",
  },
  manim_remedy: {
    image: itemPath("potion.webp"),
    name: "Remédios do Manim",
    description:
      "Fórmula manipulada à força pelo Manim no laboratório secreto para curar a Maurão.",
    type: "none",
  },
} as const);
