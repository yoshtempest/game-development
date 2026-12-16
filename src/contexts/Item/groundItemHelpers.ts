export const FOOD_PLATE_SPOIL_MS = 60_000; // 1 minuto
export const SPOIL_CHECK_INTERVAL_MS = 5_000; // Verifica a cada 10s

export function lootKey(locationId: string, x: number, y: number): string {
  return `${locationId}:${x}:${y}`;
}

/** Dá timestamp aos pratos recém-dropados sem perder o timestamp existente. */
export function withFoodPlateTimestamps(items: GroundItem[]): GroundItem[] {
  return items.map((item) =>
    item.id === "foodPlate"
      ? {
          ...item,
          droppedAt: item.droppedAt ?? Date.now(),
        }
      : { ...item },
  );
}

/** Completa o timestamp de pratos salvos antes do controle de spoilage. */
export function stampOldFoodPlates(
  data: GroundItemsSaveData,
): GroundItemsSaveData {
  let changed = false;
  const next = { ...data };

  for (const key of Object.keys(next)) {
    const loot = next[key];
    if (!loot) continue;

    let itemsChanged = false;

    const items = loot.items.map((item) => {
      if (item.id !== "foodPlate" || item.droppedAt != null) {
        return item;
      }

      changed = true;
      itemsChanged = true;

      return {
        ...item,
        droppedAt: Date.now(),
      };
    });

    if (itemsChanged) {
      next[key] = { ...loot, items };
    }
  }

  return changed ? next : data;
}

/** Converte pratos com mais de um minuto no chão em comida estragada. */
export function spoilOldFood(data: GroundItemsSaveData): GroundItemsSaveData {
  let changed = false;
  const next = { ...data };

  for (const key of Object.keys(next)) {
    const loot = next[key];
    if (!loot) continue;

    const hasSpoiledFood = loot.items.some(
      (item) =>
        item.id === "foodPlate" &&
        item.droppedAt &&
        Date.now() - item.droppedAt >= FOOD_PLATE_SPOIL_MS,
    );

    if (hasSpoiledFood) {
      changed = true;
      next[key] = {
        ...loot,
        items: loot.items.map((item) =>
          item.id === "foodPlate" &&
          item.droppedAt &&
          Date.now() - item.droppedAt >= FOOD_PLATE_SPOIL_MS
            ? { ...item, id: "spoiledFoodPlate" }
            : item,
        ),
      };
    }
  }

  return changed ? next : data;
}

/** Soma itens ao loot existente no tile, preservando a ordem de aparição. */
export function mergeLoot(
  data: GroundItemsSaveData,
  key: string,
  locationId: string,
  x: number,
  y: number,
  itemsWithTimestamp: GroundItem[],
): GroundItemsSaveData {
  const existing = data[key];

  if (existing) {
    const merged = existing.items.map((item) => ({ ...item }));

    for (const item of itemsWithTimestamp) {
      const found = merged.find((current) => current.id === item.id);

      if (found) {
        found.qty += item.qty;

        // Corrige pratos antigos que ainda não têm timestamp.
        if (found.id === "foodPlate" && found.droppedAt == null) {
          found.droppedAt = item.droppedAt ?? Date.now();
        }
      } else {
        merged.push({ ...item });
      }
    }

    return {
      ...data,
      [key]: { locationId, x, y, items: merged },
    };
  }

  return {
    ...data,
    [key]: {
      locationId,
      x,
      y,
      items: itemsWithTimestamp,
    },
  };
}

export function decrementLootItem(
  data: GroundItemsSaveData,
  key: string,
  itemId: ItemId,
): GroundItemsSaveData {
  const loot = data[key];
  if (!loot) return data;
  const next = loot.items
    .map((item) => (item.id === itemId ? { ...item, qty: item.qty - 1 } : item))
    .filter((item) => item.qty > 0);
  if (next.length === 0) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { [key]: _removed, ...rest } = data;
    return rest;
  }
  return { ...data, [key]: { ...loot, items: next } };
}

export function omitLootKey(
  data: GroundItemsSaveData,
  key: string,
): GroundItemsSaveData {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { [key]: _removed, ...rest } = data;
  return rest;
}

export function clearLocationLoot(
  data: GroundItemsSaveData,
  locationId: string,
): GroundItemsSaveData {
  const next = { ...data };
  for (const key of Object.keys(next)) {
    if (key.startsWith(`${locationId}:`)) {
      delete next[key];
    }
  }
  return next;
}
