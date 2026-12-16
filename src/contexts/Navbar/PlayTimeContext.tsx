import {
  createContext,
  useContext,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePlayer } from "@/contexts/PlayerContext";
import { CHARACTERS } from "@/data/characters/list";
import type { Character } from "@/utils/types/player/player";

import {
  loadData,
  saveData,
  type StoredData,
} from "./playTimeStorage";
import type {
  PlayTimeActionsContextType,
  PlayTimeContextType,
  PlayTimeStateContextType,
} from "./playTimeTypes";

const PlayTimeStateContext = createContext<PlayTimeStateContextType | null>(
  null,
);
const PlayTimeActionsContext = createContext<PlayTimeActionsContextType | null>(
  null,
);

export function PlayTimeProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<StoredData>(loadData);
  const { player } = usePlayer();
  const currentCharRef = useRef(player.character);

  useEffect(() => {
    currentCharRef.current = player.character;
  }, [player.character]);

  /**
   * Estado mais recente, para as escritas rodarem fora do updater.
   *
   * `saveData` e o contador de ticks moravam dentro do `setData`, contra
   * a regra de updater puro: o StrictMode reexecuta o updater em dev, o
   * que dobrava o contador e fazia salvar a cada 15s em vez de 30s.
   */
  const dataRef = useRef(data);
  dataRef.current = data;

  useEffect(() => {
    let ticks = 0;

    const intervalId = setInterval(() => {
      const char = currentCharRef.current;
      ticks += 1;

      const updated = {
        ...dataRef.current,
        playTime: {
          ...dataRef.current.playTime,
          [char]: dataRef.current.playTime[char] + 1,
        },
      };

      dataRef.current = updated;
      setData(updated);

      if (ticks % 30 === 0) saveData(updated);
    }, 1000);

    return () => {
      clearInterval(intervalId);
      saveData(dataRef.current);
    };
  }, []);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    const stored = loadData();
    if (stored.lastLoginDate === today) return;

    const current = dataRef.current;
    const isFirstLogin = current.loginDays === 0;
    const updated = {
      ...current,
      loginDays: current.loginDays + 1,
      lastLoginDate: today,
      firstLoginDate: isFirstLogin ? today : current.firstLoginDate,
    };
    dataRef.current = updated;
    setData(updated);
    saveData(updated);
  }, []);

  const commit = useCallback((updated: StoredData) => {
    dataRef.current = updated;
    setData(updated);
    saveData(updated);
  }, []);

  // ACTIONS (estáveis — não re-renderizam quem só as usa)
  const addBattleTime = useCallback(
    (character: Character, seconds: number) => {
      const updated = {
        ...dataRef.current,
        battleTime: {
          ...dataRef.current.battleTime,
          [character]: dataRef.current.battleTime[character] + seconds,
        },
      };
      commit(updated);
    },
    [commit],
  );

  const recordTile = useCallback(
    (route: string, x: number, y: number) => {
      const char = currentCharRef.current;
      const key = `${route}:${x},${y}`;
      const charVisited = dataRef.current.visited[char] ?? [];
      if (charVisited.includes(key)) return;

      commit({
        ...dataRef.current,
        visited: {
          ...dataRef.current.visited,
          [char]: [...charVisited, key],
        },
      });
    },
    [commit],
  );

  // STATE (ticka a cada segundo)
  const getTotalPlayTime = useCallback((): number => {
    let total = 0;
    for (const char of CHARACTERS) {
      total += data.playTime[char];
    }
    return total;
  }, [data]);

  const getTotalBattleTime = useCallback((): number => {
    let total = 0;
    for (const char of CHARACTERS) {
      total += data.battleTime[char];
    }
    return total;
  }, [data]);

  const getVisitedCount = useCallback(
    (character: Character): number => {
      return data.visited[character]?.length ?? 0;
    },
    [data],
  );

  const playTimeActionsValue = useMemo(
    () => ({ addBattleTime, recordTile }),
    [addBattleTime, recordTile],
  );

  const playTimeStateValue = useMemo(
    () => ({
      playTime: data.playTime,
      battleTime: data.battleTime,
      visited: data.visited,
      loginDays: data.loginDays,
      firstLoginDate: data.firstLoginDate,
      getTotalPlayTime,
      getTotalBattleTime,
      getVisitedCount,
    }),
    [data, getTotalPlayTime, getTotalBattleTime, getVisitedCount],
  );

  return (
    <PlayTimeStateContext.Provider value={playTimeStateValue}>
      <PlayTimeActionsContext.Provider value={playTimeActionsValue}>
        {children}
      </PlayTimeActionsContext.Provider>
    </PlayTimeStateContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePlayTimeState() {
  const ctx = useContext(PlayTimeStateContext);
  if (!ctx) throw new Error("usePlayTimeState precisa do PlayTimeProvider");
  return ctx;
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePlayTimeActions() {
  const ctx = useContext(PlayTimeActionsContext);
  if (!ctx) throw new Error("usePlayTimeActions precisa do PlayTimeProvider");
  return ctx;
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePlayTime(): PlayTimeContextType {
  const state = usePlayTimeState();
  const actions = usePlayTimeActions();
  return useMemo(() => ({ ...state, ...actions }), [state, actions]);
}
