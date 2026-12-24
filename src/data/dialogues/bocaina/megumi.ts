import { defineDialogue } from "@/data/dialogues/defineDialogue";

const before = defineDialogue([
  ["megumi", "Você sentiu? O General Divino passa por aqui de tarde, por dez minutos."],
  ["protagonista", "E ninguém faz nada?"],
  [
    "megumi",
    "Ninguém nunca o domou. Cada vez que cai, ele larga uma esfera do Dharma. Com as nove, larga o leme.",
  ],
  [
    "megumi",
    "Traga as nove esferas e o leme. Aí eu te vendo o pergaminho da técnica das sombras.",
  ],
]);

const ready = defineDialogue([
  ["megumi", "Nove esferas... e o leme. Você derrotou aquilo dez vezes?"],
  ["protagonista", "Dez. Agora o pergaminho."],
  ["megumi", "Junte as mãos e não olhe para trás. Com este tesouro, eu invoco..."],
]);

const owned = defineDialogue([
  ["megumi", "Ele está na sua sombra agora. Não deixe a roda girar contra você."],
]);

/** Megumi em Shibuya (issue #444). */
export function getMegumiDialogue(state: {
  hasSet: boolean;
  isOwned: boolean;
}): Dialogue[] {
  if (state.isOwned) return owned;
  return state.hasSet ? ready : before;
}
