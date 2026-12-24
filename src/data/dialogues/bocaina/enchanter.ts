import { defineDialogue } from "@/data/dialogues/defineDialogue";

/** Encantador da loja de Bocaina (issue #56). Termina na escolha da peça. */
export const enchanterDialogue = defineDialogue([
  ["encantador", "Você guarda carta na mochila feito figurinha? Que desperdício."],
  ["protagonista", "E faz o quê com elas?"],
  [
    "encantador",
    "Queima. A força do bicho passa pra sua armadura. Uma carta por peça, e a antiga vira cinza.",
  ],
]);
