import { defineDialogue } from "@/data/dialogues/defineDialogue";

/** Jax, o Pescador (issue #138). Termina abrindo a loja de iscas. */
export const jaxDialogue = defineDialogue([
  ["jax", "Opa! Jax, o Pescador, ao seu dispor. Cuidado pra não pisar no balde."],
  ["protagonista", "O que tem nesse balde?"],
  [
    "jax",
    "Isca. Miolo de pão só chama peixe. As outras chamam bicho, e quanto melhor a isca, mais brabo o bicho que sobe.",
  ],
  ["protagonista", "Brabo quanto?"],
  [
    "jax",
    "Com a abissal? O Leviathan já levou três barcos meus. Dá uma olhada aí.",
  ],
]);
