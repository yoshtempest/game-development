import { defineDialogue } from "@/data/dialogues/defineDialogue";

export const GUARD_CHOICE_PROMPT = "O que você vai fazer?";

export const GUARD_CHOICE_OPTIONS = [
  "Eu não ligo se é permitido ou não",
  "Entendido, vou embora",
] as const;

export const vigiaJoaoWarningDialogue = defineDialogue([
  [
    "vigiaJoao",
    "Ei, parado aí! A entrada na Sala dos Professores não é permitida para alunos.",
  ],
]);

export const vigiaJoaoDefeatedDialogue = defineDialogue([
  [
    "vigiaJoao",
    "Vou deixar passar dessa vez porque você é só um zé ninguém afinal.",
  ],
]);

export const vigiaJoaquimWarningDialogue = defineDialogue([
  [
    "vigiaJoaquim",
    "Ei, parado aí! A entrada na Biblioteca não é permitida sem autorização.",
  ],
]);

export const vigiaJoaquimDefeatedDialogue = defineDialogue([
  [
    "vigiaJoaquim",
    "Vou deixar passar dessa vez porque você é só um zé ninguém afinal.",
  ],
]);

export const vigiaLandoWarningDialogue = defineDialogue([
  [
    "vigiaLando",
    "Ei, parado aí! A passagem para a Quadra não é permitida por aqui.",
  ],
]);

export const vigiaLandoDefeatedDialogue = defineDialogue([
  [
    "vigiaLando",
    "Vou deixar passar dessa vez porque você é só um zé ninguém afinal.",
  ],
]);
