/**
 * O aparelho é controlado por toque? Decide só o texto das instruções: os
 * controles aceitam teclado e toque ao mesmo tempo em qualquer aparelho.
 */
export function isTouchDevice(): boolean {
  return window.matchMedia("(pointer: coarse)").matches;
}
