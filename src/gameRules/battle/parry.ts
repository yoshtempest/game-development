/**
 * Parry: tocar a direção **contrária** a quem ataca, bem na hora do golpe.
 *
 * Só vale o toque novo. Segurar o recuo é fuga (e funciona: sai do alcance),
 * então quem apenas foge não apara sem querer.
 */

/**
 * Tempo máximo entre o toque e o golpe. Pode ser generoso: o comando é
 * intencional e martelar não ajuda (`PARRY_REARM_MS`).
 */
export const PARRY_WINDOW_MS = 120;

/** No toque a janela é maior: o dedo não tem o relevo nem o curso da tecla. */
export const TOUCH_PARRY_WINDOW_MS = 150;

/** No duelo a janela é a mesma para os dois, seja qual for o aparelho. */
export const PVP_PARRY_WINDOW_MS = 90;

export function getParryWindowMs(isTouch: boolean, isPvp: boolean): number {
  if (isPvp) return PVP_PARRY_WINDOW_MS;
  return isTouch ? TOUCH_PARRY_WINDOW_MS : PARRY_WINDOW_MS;
}

/**
 * Cada direção arma uma tentativa por vez: tocar de novo antes disso não abre
 * outra janela. É o que impede martelar o direcional e aparar por acaso. A
 * trava é por direção para que se aproximar não gaste a tentativa de recuar.
 */
export const PARRY_REARM_MS = 500;

/**
 * - `parry`: zera o golpe e trava o NPC por pouco tempo.
 * - `perfect`: em cima da hora; trava por mais tempo e o próximo básico do
 *   jogador bate mais forte.
 */
export type ParryGrade = "parry" | "perfect";

/** Parte final da janela que vale como perfeito. */
export const PERFECT_PARRY_WINDOW_MS = 50;
export const TOUCH_PERFECT_PARRY_WINDOW_MS = 70;

/** Tempo em que quem bateu fica sem agir. */
export const PARRY_STAGGER_MS: Record<ParryGrade, number> = {
  parry: 800,
  perfect: 1500,
};

/** Pausa de impacto do acerto. */
export const PARRY_HITSTOP_MS: Record<ParryGrade, number> = {
  parry: 80,
  perfect: 140,
};

/** Câmera lenta do perfeito, depois da pausa: o mundo, não o jogador. */
export const PERFECT_SLOW_MS = 450;
export const PERFECT_SLOW_SPEED = 0.35;

/** Tipo do aviso que sobe da cabeça do jogador. */
export const PARRY_TEXT = {
  parry: "parry",
  perfect: "perfectParry",
} as const satisfies Record<ParryGrade, DamageType>;

/** Dano do básico que aproveita a brecha do parry perfeito. */
export const RIPOSTE_MULTIPLIER = 1.5;

/** Null = o toque veio cedo demais. No duelo não há perfeito. */
export function getParryGrade(
  tapAge: number,
  isTouch: boolean,
  isPvp: boolean,
): ParryGrade | null {
  if (tapAge > getParryWindowMs(isTouch, isPvp)) return null;
  const perfectMs = isTouch
    ? TOUCH_PERFECT_PARRY_WINDOW_MS
    : PERFECT_PARRY_WINDOW_MS;
  return !isPvp && tapAge <= perfectMs ? "perfect" : "parry";
}

type Side = "left" | "right";

/**
 * Depois do parry o jogador firma o pé: o dedo ainda está no recuo, e sem isso
 * o passo seguinte o viraria de costas bem na hora do revide.
 */
export const PARRY_PLANT_MS = 250;

/** Instante do último toque que valeu em cada direção. */
export type ParryTaps = Record<Side, number> & {
  /** Até quando o recuo ainda pressionado não anda. */
  plantedUntil: number;
};

export function createParryTaps(): ParryTaps {
  return { left: 0, right: 0, plantedUntil: 0 };
}

export function registerParryTap(
  taps: ParryTaps,
  side: Side,
  now: number,
): void {
  if (now - taps[side] < PARRY_REARM_MS) return;
  taps[side] = now;
}

/** Colado no atacante não há lado certo: as duas direções valem. */
const OVERLAP_PX = 12;

/** Há quanto tempo o jogador tocou para longe do atacante. */
export function getParryTapAge(
  taps: ParryTaps,
  playerX: number,
  attackerX: number | undefined,
  now: number,
): number {
  if (attackerX === undefined || Math.abs(playerX - attackerX) <= OVERLAP_PX) {
    return now - Math.max(taps.left, taps.right);
  }
  return now - (playerX > attackerX ? taps.right : taps.left);
}
