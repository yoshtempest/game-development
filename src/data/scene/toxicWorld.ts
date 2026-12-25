/** Quem pode desentupir a cápsula (issue #457). */
export const CAPSULE_CHARACTER: CharacterId = "babidi";
export const CAPSULE_QUEST = "unclog_capsule";

export const RICK_WORLD_ROUTE = "/mundo/rick-and-morty";
export const CAPSULE_HALL_ROUTE = "/mundo/capsulas";
export const TOXIC_WORLD_ROUTE = "/mundo/toxico";
export const RICK_TOXICO_BATTLE_ROUTE = "/battle/ricktoxico";

/** Tiles do lago do pântano, da esquerda para a direita. */
export const TOXIC_LAKE = [
  { x: 2, y: 8 },
  { x: 3, y: 8 },
  { x: 4, y: 8 },
] as const;

/** Fileiras dos dois lados do corredor. */
export const CAPSULES = [3, 7].flatMap((y) =>
  [1, 3, 5, 7, 9, 11, 13, 15].map((x) => ({ x, y })),
);

/** A entupida, na fileira do fundo. */
export const CLOGGED_CAPSULE = { x: 9, y: 3 } as const;
