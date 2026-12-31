import { defineDialogue } from "@/data/dialogues/defineDialogue";

export const mauraoAskRemedyDialogue = defineDialogue([
  {
    who: "maurao",
    pose: "good",
    message:
      "Ai minha cabeça... os remédios comuns não fazem nem cócegas nessa ressaca.",
  },
  ["protagonista", "E onde a gente arruma um remédio que preste?", "why"],
  {
    who: "maurao",
    pose: "default",
    message:
      "Só o professor Manim sabe fazer a fórmula certa. Ele se esconde num laboratório secreto acessível pela Passagem Secreta da Biblioteca.",
  },
  [
    "protagonista",
    "Beleza, vou lá convencer o Manim a preparar esses remédios!",
    "talking",
  ],
]);

export const mauraoWaitingRemedyDialogue = defineDialogue([
  {
    who: "maurao",
    pose: "default",
    message:
      "Conseguiu os remédios com o Manim? A entrada do laboratório fica pela Passagem Secreta da Biblioteca.",
  },
]);

export const mauraoDeliverRemedyDialogue = defineDialogue([
  ["protagonista", "Trouxe os remédios que o Manim preparou!", "talking"],
  {
    who: "maurao",
    pose: "good",
    message:
      "Nossa, finalmente! Vou tomar agora mesmo, tomar um banho e me trocar. Dá uma voltinha e volta depois!",
  },
]);

/** Diálogo após sair e voltar para a sala depois de entregar os remédios (#928). */
export const mauraoNormalDialogue = defineDialogue([
  ["protagonista", "Quem é você?", "why"],
  ["mauraoNormal", "Eu sou Maurao ué"],
  ["protagonista", "O que???", "ops"],
  ["mauraoNormal", "Tomei um banho e troquei de roupa, o que foi?"],
  ["protagonista", "Uau, o que um banho não faz né", "talking"],
]);

export const manimLabPreBattleDialogue = defineDialogue([
  [
    "manim",
    "O que você tá fazendo no meu laboratório secreto? Se veio pedir remédio pra Maurão, vai ter que me vencer primeiro, tá bom?",
  ],
  ["protagonista", "Então prepara os frascos porque você vai perder!", "talking"],
]);

export const manimLabPostBattleDialogue = defineDialogue([
  [
    "manim",
    "Tá bom, tá bom... você venceu! Toma logo esses remédios e entrega pra Maurão antes que eu mude de ideia, tá bom?",
  ],
  ["protagonista", "Valeu, Manim!", "talking"],
]);

export const manimLabDoneDialogue = defineDialogue([
  [
    "manim",
    "Já te entreguei os remédios da Maurão, tá bom? Quer outra aula prática de química?",
  ],
]);
