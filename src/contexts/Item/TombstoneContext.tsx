import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { TOMBSTONES_KEY } from "@/data/storageKeys";
import { useCompressedStorage } from "@/hooks/useCompressedStorage";
import type {
  PendingTombstoneSpawn,
  Tombstone,
  TombstonesSaveData,
} from "@/utils/types/npc/tombstone";
import { normalizeTombstones } from "./tombstoneHelpers";
import { useTombstoneActions } from "./useTombstoneActions";

type ContextType = {
  /** Guarda posição/direção do jogador no início de uma batalha de encontro. */
  prepareTombstoneSpawn: (pending: PendingTombstoneSpawn) => void;
  /** Descarta o pending quando o jogador volta sem vitória (fuga/derrota). */
  clearPendingTombstoneSpawn: () => void;
  /** Na morte do NPC: consome o pending e cria a lápide no tile em frente. */
  spawnVictoryTombstone: (npcType: string) => void;
  /** Ativas + em fade, separadas (render/colisão usam todas; interação só ativas). */
  getTombstones: (locationId: string) => {
    active: Tombstone[];
    fading: Tombstone[];
  };
  /** Marca como coletada: sai do save, fica em fade até poder ser pisada. */
  collectTombstone: (locationId: string, id: string) => boolean;
};

const TombstoneContext = createContext<ContextType | null>(null);

export function TombstoneProvider({ children }: { children: ReactNode }) {
  const [tombsByLocation, setTombsByLocation] =
    useCompressedStorage<TombstonesSaveData>(
      TOMBSTONES_KEY,
      {},
      normalizeTombstones,
    );

  /** Lápides coletadas nesta sessão, ainda animando o fade-out. */
  const [fadingByLocation, setFadingByLocation] = useState<TombstonesSaveData>(
    {},
  );

  const actions = useTombstoneActions({
    tombsByLocation,
    setTombsByLocation,
    setFadingByLocation,
  });

  const getTombstones = useCallback(
    (locationId: string) => ({
      active: tombsByLocation[locationId] ?? [],
      fading: fadingByLocation[locationId] ?? [],
    }),
    [tombsByLocation, fadingByLocation],
  );

  const value = useMemo(
    () => ({ ...actions, getTombstones }),
    [actions, getTombstones],
  );

  return (
    <TombstoneContext.Provider value={value}>
      {children}
    </TombstoneContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTombstones() {
  const ctx = useContext(TombstoneContext);
  if (!ctx) throw new Error("useTombstones precisa do TombstoneProvider");
  return ctx;
}
