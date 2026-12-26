import type { NpcTrait } from "@/utils/types/npc/npc";

/**
 * Explosão de luz nos ataques dos NPCs (`strike`, `windup`, `unparryable`).
 * Guardada desligada por enquanto; trocar para `true` religa as auras e dicas.
 */
export const ENABLE_NPC_ATTACK_LIGHT_BURST = false;

const ATTACK_LIGHT_TRAITS: ReadonlySet<NpcTrait> = new Set([
  "strike",
  "windup",
  "unparryable",
]);

export function isNpcAttackLightHidden(trait: NpcTrait | undefined): boolean {
  return (
    !ENABLE_NPC_ATTACK_LIGHT_BURST &&
    trait !== undefined &&
    ATTACK_LIGHT_TRAITS.has(trait)
  );
}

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
