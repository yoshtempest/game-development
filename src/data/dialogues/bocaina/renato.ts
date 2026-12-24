import { defineDialogue } from "@/data/dialogues/defineDialogue";
import { DUNGEON_MONSTERS } from "@/data/scene/dungeon";

const firstTalk = defineDialogue([
  ["renato", "Tira o sapato antes de pisar no tatame. Eu sou o Renato."],
  ["protagonista", "Você dá aula aqui?"],
  [
    "renato",
    "Eu cuido dos monstros da masmorra. Dou comida, limpo a cela e abro a porta pra quem acha que aguenta.",
  ],
  ["protagonista", "E alguém aguenta?"],
  [
    "renato",
    "Todos eles? Até hoje, só um homem conseguiu derrotar todos os monstros.",
  ],
  ["protagonista", "Quem?"],
  ["renato", "Dizem que ele é o incrível."],
]);

/** Depois da última cela: o recorde deixa de ser de um homem só. */
const champion = defineDialogue([
  ["renato", "As celas estão todas em silêncio. Foi você?"],
  ["protagonista", "Fui eu."],
  [
    "renato",
    "Então agora são dois. Você... e o incrível. Pode voltar lá quando quiser treinar.",
  ],
]);

/** Renato, que cuida da masmorra do dojô (issue #83). */
export function getRenatoDialogue(wins: number): Dialogue[] {
  if (wins >= DUNGEON_MONSTERS.length) return champion;
  if (wins === 0) return firstTalk;
  const left = DUNGEON_MONSTERS.length - wins;
  return defineDialogue([
    [
      "renato",
      left === 1
        ? "Só falta um. Foi nesse que o incrível suou."
        : `Já caíram ${wins}. Ainda tem ${left} lá embaixo, e eles ouviram a briga.`,
    ],
  ]);
}
