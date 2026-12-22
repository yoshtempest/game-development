import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type Dispatch,
  type SetStateAction,
} from "react";

import {
  createTombstone,
  TOMBSTONE_FADE_MS,
} from "@/gameRules/tombstone/tombstone";
import type {
  PendingTombstoneSpawn,
  TombstonesSaveData,
} from "@/utils/types/npc/tombstone";
import {
  appendFadingTombstone,
  removeTombstoneEntry,
  upsertTombstone,
} from "./tombstoneHelpers";

type Params = {
  tombsByLocation: TombstonesSaveData;
  setTombsByLocation: Dispatch<SetStateAction<TombstonesSaveData>>;
  setFadingByLocation: Dispatch<SetStateAction<TombstonesSaveData>>;
};

/**
 * Ações das lápides: guarda o pending do encontro, cria a lápide na vitória e
 * gerencia o fade-out das coletadas (timers limpos no unmount).
 */
export function useTombstoneActions({
  tombsByLocation,
  setTombsByLocation,
  setFadingByLocation,
}: Params) {
  const pendingRef = useRef<PendingTombstoneSpawn | null>(null);
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const prepareTombstoneSpawn = useCallback(
    (pending: PendingTombstoneSpawn) => {
      pendingRef.current = pending;
    },
    [],
  );

  const clearPendingTombstoneSpawn = useCallback(() => {
    pendingRef.current = null;
  }, []);

  const spawnVictoryTombstone = useCallback(
    (npcType: string) => {
      const pending = pendingRef.current;
      if (!pending) return;
      pendingRef.current = null;

      const tombstone = createTombstone(pending.locationId, pending, npcType);
      if (!tombstone) return;

      // se já existe lápide no mesmo tile, a nova substitui a antiga
      setTombsByLocation((prev) =>
        upsertTombstone(prev, pending.locationId, tombstone),
      );
    },
    [setTombsByLocation],
  );

  const collectTombstone = useCallback(
    (locationId: string, id: string): boolean => {
      const tombstone = tombsByLocation[locationId]?.find(
        (entry) => entry.id === id,
      );
      if (!tombstone) return false;

      setTombsByLocation((prev) =>
        removeTombstoneEntry(prev, locationId, id),
      );
      setFadingByLocation((prev) =>
        appendFadingTombstone(prev, locationId, tombstone),
      );

      const timer = setTimeout(() => {
        timersRef.current.delete(timer);
        setFadingByLocation((prev) =>
          removeTombstoneEntry(prev, locationId, id),
        );
      }, TOMBSTONE_FADE_MS);
      timersRef.current.add(timer);

      return true;
    },
    [tombsByLocation, setTombsByLocation, setFadingByLocation],
  );

  return useMemo(
    () => ({
      prepareTombstoneSpawn,
      clearPendingTombstoneSpawn,
      spawnVictoryTombstone,
      collectTombstone,
    }),
    [
      prepareTombstoneSpawn,
      clearPendingTombstoneSpawn,
      spawnVictoryTombstone,
      collectTombstone,
    ],
  );
}
