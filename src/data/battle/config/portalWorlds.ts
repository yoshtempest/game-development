import type { BattleConfig } from "./types";
import { PORTAL_WORLDS } from "@/data/scene/portalWorlds";
import {
  CHIEF_WORLD_IDS,
  WORLD_CHIEFS,
  getWorldBattleRoute,
  getWorldFlag,
} from "@/data/scene/worldChiefs";
import { getNpcDisplayName } from "@/data/npc/displayNames";
import { backgroundAudioPath } from "@/utils/paths";

const configKey = (worldId: string) => `portal_${worldId}`;

function getWorldName(worldId: string): string {
  return PORTAL_WORLDS.find(({ id }) => id === worldId)?.name ?? worldId;
}

/** A luta com o chefe de cada mundo; vencer devolve o jogador ao mapa dele. */
export const portalWorldConfigs: Record<string, BattleConfig> =
  Object.fromEntries(
    CHIEF_WORLD_IDS.map((worldId) => {
      const { npcType, background } = WORLD_CHIEFS[worldId];
      return [
        configKey(worldId),
        {
          npcType,
          onVictory: ({ navigate, setFlag }) => {
            setFlag(getWorldFlag(worldId));
            void navigate(-1);
          },
          victoryDescription: `${getWorldName(worldId)}: você derrotou ${getNpcDisplayName(npcType)}`,
          background,
          audioSrc: backgroundAudioPath("/battle/Jojo.m4a"),
        } satisfies BattleConfig,
      ];
    }),
  );

export const portalWorldRoutes: Record<string, string> = Object.fromEntries(
  CHIEF_WORLD_IDS.map((id) => [getWorldBattleRoute(id), configKey(id)]),
);
