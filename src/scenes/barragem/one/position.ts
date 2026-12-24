/** Trilha de volta para a quadra. */
export const BARRAGEM_EXIT = { x: 8, y: 12 } as const;

/** Terra fofa onde saem as iscas. */
export const BARRAGEM_DIG_SPOTS = [
  { x: 3, y: 9 },
  { x: 13, y: 9 },
] as const;

/** Balde em que o jogador escolhe a isca do anzol. */
export const BARRAGEM_BUCKET = { x: 10, y: 8 } as const;

/** Entrada pela trilha. */
export const barragemInitialPosition: ExplorePosition = {
  x: 8,
  y: 10,
  direction: "up",
};
