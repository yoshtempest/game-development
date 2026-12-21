import { RAPARIGA_SPAWN_CHANCE } from "./helpers";

type LootItemLike = { id: string; droppedAt?: number };
type LootLike = { items: LootItemLike[] };

/** Localização atual do player (locationId > sceneId > rota). */
export function resolveCurrentLocation(
  player: { locationId?: string; sceneId?: string },
  pathname: string,
): string | undefined {
  return player.locationId ?? player.sceneId ?? pathname;
}

/** Acha um prato de comida ainda fresco (dentro do prazo de estragar). */
export function findFreshFoodPlate<T extends LootLike>(
  loots: T[],
  now: number,
  spoilMs: number,
): T | undefined {
  return loots.find((loot) =>
    loot.items.some(
      (item) =>
        item.id === "foodPlate" &&
        item.droppedAt != null &&
        now - item.droppedAt < spoilMs,
    ),
  );
}

/** Sorteia se a Rapariga aparece neste ciclo de verificação. */
export function shouldSpawnRapariga(
  random: number = Math.random(),
): boolean {
  return random < RAPARIGA_SPAWN_CHANCE;
}
