import { defineDialogue } from "@/data/dialogues/defineDialogue";

/** Izelândia na sala dos professores (issue #417); depois vem a escolha. */
export const izelandiaGreeting = defineDialogue([
  ["izelandia", "Chegou cedo, hein? Milagre. Os outros nem avisaram que faltam."],
  ["izelandia", "Se você já está aqui, a gente pode começar."],
]);

export const izelandiaLesson = defineDialogue([
  [
    "izelandia",
    "Pessoal, o prazo tá chegando e eu preciso que vocês batam a meta no IDEPI...",
  ],
  [
    "izelandia",
    "Vamos colocar metas, vocês já viram a Neguinha na plataforma do elefante castrado? leiam gente porque o prazo já tá acabando e ainda...",
  ],
  ["protagonista", "(Essa voz... dá um sono... melhor sentar.)"],
]);

export const izelandiaRunning = defineDialogue([
  ["izelandia", "Senta aí numa cadeira que a aula já começou!"],
]);
