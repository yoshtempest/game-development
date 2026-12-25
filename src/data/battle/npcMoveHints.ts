import type { NpcTrait } from "@/utils/types/npc/npc";

/**
 * Explicação dos avisos do NPC, mostrada uma vez cada. Fala do que o jogador vê
 * (a cor em volta do inimigo) e do que fazer: a regra em si fica nos números.
 */
export const NPC_MOVE_HINTS: Partial<Record<NpcTrait, string>> = {
  strike:
    "Brilho dourado: vem golpe! Toque para longe do inimigo bem na hora e dê um parry. Recuar cedo também escapa.",
  unparryable:
    "Brilho roxo: este golpe não dá para aparar. Saia de perto!",
  windup:
    "Brilho vermelho crescendo: vem golpe pesado. Afaste-se, bloqueie, dê um dash ou apare tocando para longe na hora!",
  guard:
    "Anel azul: ele se protegeu e vai revidar. Pare de bater ou quebre a guarda com um golpe forte!",
  fury: "Brilho laranja: com pouca vida, o chefe ataca mais rápido!",
};
