import { canMoveTo } from "./collision";
import { canStepTo, getTileHeight } from "./levels";

type Tile = { x: number; y: number };

export type PortalEntryStep = Tile & { direction: Direction };

export type PortalEntryPlan = {
  portal: Tile;
  /** Passos do jogador até o portal; o último é o próprio portal. */
  path: PortalEntryStep[];
};

type Params = {
  map: number[][];
  heightMap?: number[][];
  /** Quem abre o portal. */
  caster: Tile;
  player: Tile;
  /** Tiles que ninguém pisa: outros NPCs e portas, que tirariam da cena. */
  blocked?: readonly Tile[];
};

const STEPS: readonly PortalEntryStep[] = [
  { x: -1, y: 0, direction: "left" },
  { x: 1, y: 0, direction: "right" },
  { x: 0, y: -1, direction: "up" },
  { x: 0, y: 1, direction: "down" },
];

const isSame = (a: Tile, b: Tile) => a.x === b.x && a.y === b.y;

/** Contornar quem invocou custa 4 passos; mais que isso é volta em parede. */
const MAX_DETOUR = 4;

/** Menor caminho de `from` a `to`; `null` quando não há. */
function findPath(
  { map, heightMap }: Pick<Params, "map" | "heightMap">,
  from: Tile,
  to: Tile,
  blocked: readonly Tile[],
): PortalEntryStep[] | null {
  const queue: { tile: Tile; path: PortalEntryStep[] }[] = [
    { tile: from, path: [] },
  ];
  const seen = new Set([`${from.x},${from.y}`]);

  for (const { tile, path } of queue) {
    if (isSame(tile, to)) return path;
    const height = getTileHeight(heightMap, tile.x, tile.y);
    for (const step of STEPS) {
      const next = { x: tile.x + step.x, y: tile.y + step.y };
      const key = `${next.x},${next.y}`;
      if (
        seen.has(key) ||
        !canMoveTo(map, next.x, next.y) ||
        !canStepTo(height, heightMap, next.x, next.y) ||
        blocked.some((other) => isSame(other, next))
      ) {
        continue;
      }
      seen.add(key);
      queue.push({
        tile: next,
        path: [...path, { ...next, direction: step.direction }],
      });
    }
  }
  return null;
}

/**
 * Onde o portal abre e por onde o jogador anda até ele. O lugar é ao lado de
 * quem invoca; em cima ou embaixo só quando os dois lados estão tomados ou
 * atrás de uma parede, e o jogador nunca atravessa quem invocou. `null` = não cabe portal alcançável.
 */
export function planPortalEntry({
  map,
  heightMap,
  caster,
  player,
  blocked = [],
}: Params): PortalEntryPlan | null {
  const obstacles = [...blocked, caster];
  const casterHeight = getTileHeight(heightMap, caster.x, caster.y);

  const plans = STEPS.flatMap((step): PortalEntryPlan[] => {
    const portal = { x: caster.x + step.x, y: caster.y + step.y };
    if (
      isSame(portal, player) ||
      getTileHeight(heightMap, portal.x, portal.y) !== casterHeight
    ) {
      return [];
    }
    const path = findPath({ map, heightMap }, player, portal, obstacles);
    return path ? [{ portal, path }] : [];
  });

  const beside = plans.filter(
    ({ portal, path }) =>
      portal.y === caster.y && path.length <= MAX_DETOUR,
  );
  const [best] = (beside.length > 0 ? beside : plans).sort(
    (a, b) => a.path.length - b.path.length,
  );
  return best ?? null;
}
