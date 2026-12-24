import { defineDialogue } from "@/data/dialogues/defineDialogue";

/** Dono da loja de Bocaina (issue #144). Termina abrindo o balcão de venda. */
export const shopkeeperDialogue = defineDialogue([
  [
    "lojista",
    "Entra, entra! Aqui eu compro de tudo: osso, minério, peixe, carta velha...",
  ],
  ["protagonista", "E paga em quê?"],
  ["lojista", "Em kwanza vivo. Mostra o que tem nessa mochila."],
]);
