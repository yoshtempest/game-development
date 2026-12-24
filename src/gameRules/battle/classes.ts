export const CLASSES: PlayerClass[] = ["fracote", "idiota", "amostradinho"];

/** Dano causado pelo jogador (amostradinho) e recebido por ele (idiota). */
export const CLASS_DAMAGE_MODIFIER = {
  amostradinho: 1.1,
  idiota: 0.8,
} as const;

/** Fração da recarga das habilidades que sobra para a classe (fracote: 90%). */
export const CLASS_COOLDOWN_MODIFIER = { fracote: 0.9 } as const;

function percent(modifier: number): number {
  return Math.round(Math.abs(modifier - 1) * 100);
}

/**
 * Texto da escolha de classe. Sai dos modificadores: escrito à mão, ele já
 * prometeu 8% e 1% enquanto a regra aplicava 20% e 10%.
 */
export const CLASS_DESCRIPTIONS: Record<NonNullable<PlayerClass>, string> = {
  fracote: `Age mais: habilidades têm ${percent(CLASS_COOLDOWN_MODIFIER.fracote)}% menos recarga.`,
  idiota: `Aguenta mais: recebe ${percent(CLASS_DAMAGE_MODIFIER.idiota)}% menos dano.`,
  amostradinho: `Bate mais: causa ${percent(CLASS_DAMAGE_MODIFIER.amostradinho)}% mais dano.`,
};
