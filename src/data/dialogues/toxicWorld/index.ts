import { defineDialogue } from "@/data/dialogues/defineDialogue";

/** Rick qualquer que passa a missão da cápsula (issue #457). */
export const rickNeedsBabidi = defineDialogue([
  [
    "rickQualquer",
    "Tem uma cápsula entupida no corredor e nenhum Rick quer meter a mão. Você também não serve.",
  ],
  [
    "rickQualquer",
    "Preciso de alguém *burp* tóxico de verdade. Verde, orelhudo... volta com o Babidi.",
  ],
]);

export const rickGivesQuest = defineDialogue([
  ["rickQualquer", "Você! Verdinho! Quer ganhar uma grana? Quer dizer, XP?"],
  ["protagonista", "Depende do cheiro."],
  [
    "rickQualquer",
    "Uma cápsula de desintoxicação entupiu. É a que tá brilhando verde, lá no fundo do corredor. Desentope pra mim.",
  ],
  ["protagonista", "E o que essa cápsula faz?"],
  [
    "rickQualquer",
    "Tira a toxicidade de quem entra e joga *burp* pra algum lugar. Não perguntei pra onde.",
  ],
]);

export const rickWaiting = defineDialogue([
  ["rickQualquer", "Corredor, lá no fundo, a verde. Não tem mistério."],
]);

export const rickThanks = defineDialogue([
  ["rickQualquer", "Ela voltou a fazer *glub*. Você viu alguém lá dentro?"],
  ["protagonista", "Não. Ninguém."],
  ["rickQualquer", "Ótimo. Eu também não quero saber."],
]);

/** Encontro no pântano. Termina na luta. */
export const rickToxicoDialogue = defineDialogue([
  ["protagonista", "Eu só entrei pra relaxar... que pântano é esse?"],
  [
    "rickToxico",
    "ESSE pântano é MEU! Tudo que você cuspiu de podre nessa cápsula veio parar aqui. Veio parar em MIM!",
  ],
  ["protagonista", "Então você é... eu?"],
  [
    "rickToxico",
    "Eu sou a parte que presta! Um mundo inteiro de veneno, e eu não divido com o original!",
  ],
  ["protagonista", "Eu só quero desentupir o cano, meu filho."],
  ["rickToxico", "Então vem desentupir!"],
]);
