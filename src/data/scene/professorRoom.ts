/**
 * O que é sólido na arte da sala dos professores, medido em tiles sobre
 * `professorsRoom.svg`: paredes e armários em cima, a mesa no meio.
 */
const TABLE = { left: 7, right: 11, top: 5, bottom: 10 } as const;
const WALL_BOTTOM = 3;

/** Cadeiras nos dois lados da mesa; a de baixo e a do topo ficam vazias. */
export const PROFESSOR_ROOM_CHAIRS = [5, 6, 8, 9].flatMap((y) => [
  { x: TABLE.left - 1, y },
  { x: TABLE.right + 1, y },
]);

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

export const PROFESSOR_ROOM_SOLIDS = [
  ...range(0, WALL_BOTTOM).flatMap((y) => range(0, 16).map((x) => ({ x, y }))),
  ...range(TABLE.top, TABLE.bottom).flatMap((y) =>
    range(TABLE.left, TABLE.right).map((x) => ({ x, y })),
  ),
  ...PROFESSOR_ROOM_CHAIRS,
];

export const IZELANDIA_SPOT = { x: 7, y: 3 } as const;

/** Canto livre do chão: o meio da cena padrão cairia em cima da mesa. */
export const PROFESSOR_ROOM_SPAWN: ExplorePosition = {
  x: 6,
  y: 11,
  direction: "up",
};
