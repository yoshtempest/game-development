import { defineDialogue } from "@/data/dialogues/defineDialogue";

/** Baal na casa em chamas (issue #73). Termina na escolha de lutar. */
export const baalDialogue = defineDialogue([
  ["baal", "Você entrou. Ninguém entra numa casa pegando fogo por engano."],
  ["protagonista", "A porta estava aberta."],
  [
    "baal",
    "Estava aberta porque eu deixei. Senti sua força daqui de dentro, e as velas também.",
  ],
  ["baal", "Humano miserável... quer mesmo saber por que o culto se ajoelha?"],
]);
