import { VISITED_LOCATIONS_KEY, VISITED_PLACES_KEY } from "@/data/storageKeys";
import {
  recordVisit,
  seedVisitedPlaces,
  type VisitedPlaces,
} from "@/gameRules/travel/visitedPlaces";
import { slotKey } from "@/services/save/slotManager";

function readRecord(key: string): Record<string, string> | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Record<string, string>) : null;
  } catch {
    return null;
  }
}

export function loadVisitedPlaces(): VisitedPlaces {
  return (
    readRecord(slotKey(VISITED_PLACES_KEY)) ??
    seedVisitedPlaces(
      Object.keys(readRecord(slotKey(VISITED_LOCATIONS_KEY)) ?? {}),
    )
  );
}

export function saveVisit(route: string) {
  const visited = loadVisitedPlaces();
  const next = recordVisit(visited, route);
  if (next === visited) return;
  try {
    localStorage.setItem(slotKey(VISITED_PLACES_KEY), JSON.stringify(next));
  } catch {
    // Sem espaço no aparelho, o lugar só não entra na lista.
  }
}
