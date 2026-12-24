const COLS = 17;
const ROWS = 13;
/** Última linha de água; abaixo dela é grama. */
export const BARRAGEM_SHORE_Y = 6;

/** Píer que entra na água, no meio da margem. */
export const BARRAGEM_PIER = { x: 8, top: 4 } as const;

function isWalkable(x: number, y: number): boolean {
  if (x === 8 && y === ROWS - 1) return true;
  if (x === 0 || x === COLS - 1 || y === ROWS - 1) return false;
  if (y < BARRAGEM_SHORE_Y) {
    return x === BARRAGEM_PIER.x && y >= BARRAGEM_PIER.top;
  }
  return true;
}

/** Barragem: água em cima, margem embaixo e um píer para pescar no fundo. */
export const barragem = Array.from({ length: ROWS }, (_, y) =>
  Array.from({ length: COLS }, (_, x) => (isWalkable(x, y) ? 0 : 1)),
);

/** Tiles de água que dá para alcançar com a vara, da margem ou do píer. */
export const BARRAGEM_WATER_TILES = barragem.flatMap((row, y) =>
  y >= BARRAGEM_SHORE_Y
    ? []
    : row.flatMap((tile, x) => {
        const reachable = [
          barragem[y + 1]?.[x],
          barragem[y]?.[x - 1],
          barragem[y]?.[x + 1],
        ].includes(0);
        return tile === 1 && reachable && x > 0 && x < COLS - 1
          ? [{ x, y }]
          : [];
      }),
);
