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

type Side = "left" | "right";

/** Instante do último toque que valeu em cada direção. */
export type ParryTaps = Record<Side, number>;

export function createParryTaps(): ParryTaps {
  return { left: 0, right: 0 };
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
