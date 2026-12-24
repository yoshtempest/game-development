/** Encontro com o "Eu" na boca do portal (issue #669). `true` = fala dele. */
export const OTHER_SELF_LINES: readonly (readonly [boolean, string])[] = [
  [true, "Então você também chegou até aqui... Olha bem pra mim."],
  [false, "Peraí. Você... sou eu?!"],
  [
    true,
    "Meu universo acabou. A corrupção que começou no Jomásio engoliu tudo, e eu fui o único que atravessou.",
  ],
  [false, "Sinto muito, cara. A gente dá um jeito, tem espaço pra dois."],
  [true, "Não tem. Eu vou viver aqui, e só pode haver 1 de nós 2."],
];

/** Chance de a cópia sair do portal quando o jogador vai entrar. */
export const OTHER_SELF_CHANCE = 0.15;

export const OTHER_SELF_BATTLE_ROUTE = "/battle/eu";
