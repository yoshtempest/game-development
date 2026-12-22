import { useCallback, useMemo } from "react";

import { useCompressedStorage } from "@/hooks/useCompressedStorage";
import { HEARD_DIALOGUES_KEY } from "@/data/storageKeys";
import type { SceneNPCData } from "@/utils/types/maps/exploreScene";

export type NpcDialogueHint = {
  key: string;
  gridX: number;
  gridY: number;
  /** `!` = fala ainda não ouvida; `?` = já ouvida, dá para repetir. */
  icon: "!" | "?";
};

type HintNpc = Pick<
  SceneNPCData,
  "gridX" | "gridY" | "id" | "hidden" | "interaction"
>;

type Params = {
  route: string;
  npcs: readonly HintNpc[];
  map: number[][];
  /** Diálogo atual da cena, já resolvido pelo contexto (quests, itens...). */
  dialogueData: readonly Dialogue[];
};

/** Tile que abre o diálogo da cena (ver `useSceneInteraction`). */
const DIALOGUE_TILE = 2;

/** O NPC fica em cima do tile de diálogo ou, em posição fracionada, ao lado. */
function touchesDialogueTile(map: number[][], npc: HintNpc): boolean {
  const xs = [Math.floor(npc.gridX), Math.ceil(npc.gridX)];
  const ys = [Math.floor(npc.gridY), Math.ceil(npc.gridY)];
  return ys.some((y) => xs.some((x) => map[y]?.[x] === DIALOGUE_TILE));
}

/** NPC com conversa própria: identidade pelo `id` ou, sem ele, pelo tile. */
function npcHintKey(route: string, npc: HintNpc): string {
  return `${route}|npc:${npc.id ?? `${npc.gridX},${npc.gridY}`}`;
}

/**
 * Diz quais NPCs da cena têm conversa e se ela já foi ouvida (issue #638).
 *
 * A chave do diálogo da cena leva a primeira fala: quando uma quest ou item
 * troca o texto, o ícone volta a ser "!" sem precisar de regra por cena.
 */
export function useNpcDialogueHints({
  route,
  npcs,
  map,
  dialogueData,
}: Params) {
  const [heard, setHeard] = useCompressedStorage<string[]>(
    HEARD_DIALOGUES_KEY,
    [],
  );

  const first = dialogueData[0];
  const sceneKey = first
    ? `${route}|${dialogueData.length}|${first.message}`
    : null;

  const markHeard = useCallback(
    (key: string | null) => {
      if (key === null) return;
      setHeard((prev) => (prev.includes(key) ? prev : [...prev, key]));
    },
    [setHeard],
  );

  const markSceneHeard = useCallback(
    () => markHeard(sceneKey),
    [markHeard, sceneKey],
  );
  const markNpcHeard = useCallback(
    (npc: HintNpc) => markHeard(npcHintKey(route, npc)),
    [markHeard, route],
  );

  const hints = useMemo<NpcDialogueHint[]>(
    () =>
      npcs.flatMap((npc) => {
        if (npc.hidden) return [];
        const key = npc.interaction
          ? npcHintKey(route, npc)
          : touchesDialogueTile(map, npc)
            ? sceneKey
            : null;
        if (key === null) return [];
        return {
          key: npc.id ?? `${npc.gridX},${npc.gridY}`,
          gridX: npc.gridX,
          gridY: npc.gridY,
          icon: heard.includes(key) ? "?" : "!",
        };
      }),
    [npcs, map, route, sceneKey, heard],
  );

  return { hints, markSceneHeard, markNpcHeard };
}
