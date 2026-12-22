/**
 * Aviso de "o jogador acabou de se curar" na exploração.
 *
 * O HP da exploração vira `null` ao encher, então quem desenha não tem como
 * distinguir uma poção do último tick da regeneração olhando só o valor: quem
 * cura é que avisa.
 */
const listeners = new Set<() => void>();
let count = 0;

export function emitHealPulse(): void {
  count += 1;
  listeners.forEach((listener) => listener());
}

export function subscribeHealPulse(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getHealPulseCount(): number {
  return count;
}
