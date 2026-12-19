import {
  EIGHT_HUNDRED_MS,
  EIGHT_THOUSAND_MS,
  FIVE_THOUSAND_MS,
  ONE_THOUSAND_MS,
  TEN_THOUSAND_MS,
} from "@/data/ms";
import { ProjectileHpConstants } from "@/data/projectile";
import type { NPCBattleState } from "@/utils/types/npc/npc";

/**
 * Estado da IA do Neimito, guardado em `npc.ai.neimito`.
 *
 * Os golpes especiais (gravidade e CLT) têm cooldown próprio, separado do
 * `lastAttackRef`, porque o `lastAttackRef` é compartilhado entre melee e a
 * pedra: se a gravidade consumisse esse ref, ela empurraria a pedra para
 * depois e o Neimito viraria um NPC só de debuff.
 */
export type NeimitoAI = {
  lastGravity: number;
  lastClt: number;
  /** Fim da animação do golpe especial atual (0 = nenhum em curso). */
  actionUntil: number;
  actionState: NPCBattleState["state"];
};

export const MELEE_RANGE = 50;

/**
 * Controle da gravidade: deixa o jogador lento. Reusa o status `paralyze`,
 * que já corta a velocidade de andar pela metade (`getStep`) — é exatamente
 * a "lentidão" pedida na issue, sem criar um status paralelo.
 * Decisão para revisar: cooldown de 8s.
 */
export const GRAVITY_COOLDOWN = EIGHT_THOUSAND_MS;

/**
 * CLT: "Vocês estão com sono por que? Vocês não trabalham!". Deixa o
 * personagem dormindo via `freeze` (imobiliza por completo, duração padrão
 * de `STATUS_DURATIONS_MS.freeze`). Só sai de perto para o jogador ter como
 * fugir do golpe mantendo distância.
 * Decisão para revisar: cooldown de 10s, alcance de 140px e status `freeze`
 * no lugar de um status `sleep` dedicado.
 */
export const CLT_COOLDOWN = TEN_THOUSAND_MS;
export const CLT_RANGE = 140;

/**
 * Pedra "que vai daqui em Picos": projétil grande, físico, que não dá para
 * desviar agachando (é larga demais) e aguenta o dobro de golpes de um
 * projétil comum antes de quebrar.
 * Decisão para revisar: cooldown de 5s e HP 2x o padrão.
 */
export const ROCK_COOLDOWN = FIVE_THOUSAND_MS;
export const ROCK_HP = ProjectileHpConstants.DEFAULT_HP * 2;
export const ROCK_IDLE_DURATION = ONE_THOUSAND_MS;
export const ROCK_SPRITE = "neimitoRock";
export const ROCK_HEIGHT_OFFSET = 150;

/** Duração em que o sprite do golpe especial fica na tela. */
export const SPECIAL_ACTION_DURATION = EIGHT_HUNDRED_MS;

/** Inicializa o estado com os cooldowns "recém usados" no começo da luta. */
export function getNeimitoAi(npc: NPCBattleState, now: number): NeimitoAI {
  npc.ai ??= {};
  npc.ai.neimito ??= {
    lastGravity: now,
    lastClt: now,
    actionUntil: 0,
    actionState: "idle",
  };
  return npc.ai.neimito;
}

/** Marca o início de um golpe especial e devolve o resultado para o tick. */
export function startNeimitoAction(
  npc: NPCBattleState,
  ai: NeimitoAI,
  now: number,
  state: NPCBattleState["state"],
): { x: number; y: number; state: NPCBattleState["state"] } {
  ai.actionUntil = now + SPECIAL_ACTION_DURATION;
  ai.actionState = state;
  return { x: npc.x, y: npc.y, state };
}
