/**
 * Sala branca dos portais. Só as bordas bloqueiam: sem piso, sombra nem parede
 * à vista, o jogador se orienta apenas pelos portais.
 */
export const portalRoom = Array.from({ length: 13 }, (_, y) =>
  Array.from({ length: 17 }, (_, x) =>
    x === 0 || y === 0 || x === 16 || y === 12 ? 1 : 0,
  ),
);
