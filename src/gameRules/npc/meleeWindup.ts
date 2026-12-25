import { canAttack, isNear, registerAttack } from "@/gameRules/npc/behavior";

/**
 * Preparo do golpe comum: o NPC firma o pé e brilha antes de bater, para que
 * exista o que ler (e aparar). Enquanto prepara, o tick da IA o segura parado e
 * não roda o ataque; ao fim, o ataque roda de novo e o golpe sai.
 *
 * O tempo conta em ms de jogo somados por tick, como na pressão do NPC: pausa e
 * parada de tempo congelam o aviso junto com a luta.
 */
export const MELEE_WINDUP_MS = 360;

/**
 * Quanto o golpe alcança além do ponto em que foi preparado. O jogador anda
 * até ~50 px na janela do parry: sem folga, tocar para longe tiraria do alcance em
 * vez de aparar. Recuar desde o começo do aviso (~120 px) ainda escapa.
 */
export const STRIKE_EXTRA_REACH = 50;

export type MeleeWindup = {
  /** ms que faltam para o golpe; 0 = não está preparando. */
  leftMs: number;
  /** O preparo acabou neste tick: o golpe sai agora. */
  isReady: boolean;
  /** Agarrão: o parry não o para, e o brilho muda de cor para avisar. */
  isUnparryable: boolean;
};

export function createMeleeWindup(): MeleeWindup {
  return { leftMs: 0, isReady: false, isUnparryable: false };
}

/** Desarma o golpe (parry, atordoamento, medo, outro golpe por cima). */
export function cancelMeleeWindup(windup: MeleeWindup): void {
  windup.leftMs = 0;
  windup.isReady = false;
}

/** Anda o relógio do preparo. Devolve true enquanto o NPC deve ficar parado. */
export function stepMeleeWindup(windup: MeleeWindup, dtMs: number): boolean {
  if (windup.leftMs <= 0) return false;
  windup.leftMs = Math.max(0, windup.leftMs - dtMs);
  if (windup.leftMs > 0) return true;
  windup.isReady = true;
  return false;
}

type StrikeParams = {
  windup: MeleeWindup;
  npcX: number;
  npcY: number;
  playerX: number;
  playerY: number;
  range: number;
  cooldown: number;
  lastAttackRef: { current: number };
  windupMs?: number;
  isUnparryable?: boolean;
};

/**
 * Devolve true só no tick em que o golpe sai **e** alcança. O preparo começa
 * antes do fim da recarga, então o intervalo entre dois golpes continua sendo
 * `cooldown`. Golpe que saiu e não alcançou gasta a recarga: é a brecha.
 */
export function tryStrike({
  windup,
  npcX,
  npcY,
  playerX,
  playerY,
  range,
  cooldown,
  lastAttackRef,
  windupMs = MELEE_WINDUP_MS,
  isUnparryable = false,
}: StrikeParams): boolean {
  if (windup.isReady) {
    windup.isReady = false;
    registerAttack(lastAttackRef);
    // A folga existe por causa do parry: sem ele, recuar basta para escapar.
    const reach = windup.isUnparryable ? range : range + STRIKE_EXTRA_REACH;
    return isNear(npcX, npcY, playerX, playerY, reach);
  }
  if (windup.leftMs > 0) return false;
  if (!isNear(npcX, npcY, playerX, playerY, range)) return false;
  if (!canAttack(lastAttackRef, Math.max(0, cooldown - windupMs))) return false;
  windup.leftMs = windupMs;
  windup.isUnparryable = isUnparryable;
  return false;
}

/**
 * Golpe que se resolve sozinho depois de solto (investida): prepara
 * quando `wants` e devolve true no tick de soltar, sem medir o alcance.
 */
export function windUpTo(windup: MeleeWindup, wants: boolean): boolean {
  if (windup.isReady) {
    windup.isReady = false;
    return true;
  }
  if (wants && windup.leftMs <= 0) {
    windup.leftMs = MELEE_WINDUP_MS;
    windup.isUnparryable = false;
  }
  return false;
}

/**
 * O mesmo brilho para golpe com preparo ou pulo próprio: acende só no fim, para
 * que "brilho cheio" queira dizer "agora" em qualquer inimigo.
 */
export function getStrikeTrait(msLeft: number): "strike" | undefined {
  return msLeft <= MELEE_WINDUP_MS ? "strike" : undefined;
}
