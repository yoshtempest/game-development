/**
 * Barreira vertical da arena (a Parede de Gelo da Laricell): uma faixa em x,
 * `[x - halfWidth, x + halfWidth]`, que o NPC não atravessa e onde todo
 * projétil inimigo se parte. `until` é o deadline em `Date.now()`.
 */
export type BattleBarrier = {
  x: number;
  /** Chão em que a barreira foi erguida: ela não acompanha o pulo de quem a criou. */
  y: number;
  halfWidth: number;
  until: number;
};

/**
 * Zona de cegueira (a Bomba de Fumaça): enquanto `until` não vence, cada golpe
 * de um inimigo dentro de `[x - radius, x + radius]` tem `missChance` de errar. Fica num ref (e não em estado)
 * porque a IA consulta a cada golpe, dentro do tick de 20ms.
 */
export type NpcBlind = {
  x: number;
  radius: number;
  until: number;
  missChance: number;
};

/**
 * Estado mental aplicado ao NPC pela magia Darkus: com medo ele só foge do
 * jogador; confuso, anda para o lado errado e erra metade dos golpes.
 */
export type NpcMind = {
  until: number;
  kind: "fear" | "confuse";
};
