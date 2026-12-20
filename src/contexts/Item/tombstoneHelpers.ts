import type {
  Tombstone,
  TombstonesSaveData,
} from "@/utils/types/npc/tombstone";

export function isValidTombstone(value: unknown): value is Tombstone {
  if (!value || typeof value !== "object") return false;
  const t = value as Partial<Tombstone>;
  return (
    typeof t.id === "string" &&
    typeof t.locationId === "string" &&
    typeof t.x === "number" &&
    typeof t.y === "number" &&
    (t.variant === "front" || t.variant === "back" || t.variant === "side") &&
    typeof t.npcType === "string"
  );
}

export function normalizeTombstones(data: TombstonesSaveData): TombstonesSaveData {
  const safe: TombstonesSaveData = {};
  for (const [locationId, entries] of Object.entries(data ?? {})) {
    if (!Array.isArray(entries)) continue;
    const valid = entries.filter(isValidTombstone);
    if (valid.length > 0) safe[locationId] = valid;
  }
  return safe;
}

/** Insere a lápide substituindo uma eventual existente no mesmo id. */
export function upsertTombstone(
  data: TombstonesSaveData,
  locationId: string,
  tombstone: Tombstone,
): TombstonesSaveData {
  return {
    ...data,
    [locationId]: [
      ...(data[locationId] ?? []).filter((entry) => entry.id !== tombstone.id),
      tombstone,
    ],
  };
}

export function removeTombstoneEntry(
  data: TombstonesSaveData,
  locationId: string,
  id: string,
): TombstonesSaveData {
  return {
    ...data,
    [locationId]: (data[locationId] ?? []).filter((entry) => entry.id !== id),
  };
}

export function appendFadingTombstone(
  data: TombstonesSaveData,
  locationId: string,
  tombstone: Tombstone,
): TombstonesSaveData {
  return {
    ...data,
    [locationId]: [...(data[locationId] ?? []), tombstone],
  };
}
