/**
 * O aparelho é controlado por toque? Decide o texto das instruções e as folgas
 * de tempo do dedo; os controles aceitam teclado e toque em qualquer aparelho.
 */
export function isTouchDevice(): boolean {
  return window.matchMedia("(pointer: coarse)").matches;
}
