import { FIFTY_MS } from "@/data/ms";

/**
 * Janela (ms) entre a entrada do jogador e o golpe para o parry disparar.
 * Precisa ser um toque bem no timing do hit.
 */
export const PARRY_WINDOW_MS = FIFTY_MS;

/** No toque a janela é maior: o dedo não tem o relevo nem o curso da tecla. */
export const TOUCH_PARRY_WINDOW_MS = 90;

/** No duelo a janela é a mesma para os dois, seja qual for o aparelho. */
export function getParryWindowMs(isTouch: boolean, isPvp: boolean): number {
  return isTouch && !isPvp ? TOUCH_PARRY_WINDOW_MS : PARRY_WINDOW_MS;
}
