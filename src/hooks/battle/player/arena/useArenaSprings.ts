import { useEffect } from "react";
import type { Dispatch, SetStateAction } from "react";

import { useLatestRef } from "@/hooks/useLatestRef";
import { getSpringLaunch } from "@/gameRules/battle/arenaSprings";
import type { NpcArena } from "@/utils/types/npc/arena";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";

type Params = {
  arena: NpcArena | undefined;
  setPlayer: Dispatch<SetStateAction<Player>>;
};

/**
 * Molas da arena (issue #289): quem pisa é jogado para cima. Roda em cada
 * aparelho sobre o próprio jogador, e não na IA: no co-op a mola precisa
 * funcionar também para o parceiro, que só espelha o NPC.
 */
export function useArenaSprings({ arena, setPlayer }: Params) {
  const arenaRef = useLatestRef(arena);
  const hasSprings =
    arena?.objects.some(({ kind }) => kind === "spring") ?? false;

  useEffect(() => {
    if (!hasSprings) return;
    const id = setGameInterval(() => {
      setPlayer((p) => {
        const velY = getSpringLaunch(p, arenaRef.current?.objects ?? []);
        return velY === null ? p : { ...p, velY, state: "jump" };
      });
    }, 20);
    return () => clearGameInterval(id);
  }, [hasSprings, arenaRef, setPlayer]);
}
