import type { BattleConfig } from "./types";
import { PORTAL_WORLDS, getPortalWorldRoute } from "@/data/scene/portalWorlds";
import { getNpcDisplayName } from "@/data/npc/displayNames";
import { backgroundAudioPath } from "@/utils/paths";

const configKey = (worldId: string) => `portal_${worldId}`;

/** Uma batalha por portal; vencer devolve o jogador à sala branca. */
export const portalWorldConfigs: Record<string, BattleConfig> =
  Object.fromEntries(
    PORTAL_WORLDS.map((world) => [
      configKey(world.id),
      {
        npcType: world.npcType,
        onVictory: ({ navigate }) => {
          void navigate(-1);
        },
        victoryDescription: `${world.name}: você derrotou ${getNpcDisplayName(world.npcType)}`,
        background: world.background,
        audioSrc: backgroundAudioPath("/battle/Jojo.m4a"),
      } satisfies BattleConfig,
    ]),
  );

export const portalWorldRoutes: Record<string, string> = Object.fromEntries(
  PORTAL_WORLDS.map(({ id }) => [getPortalWorldRoute(id), configKey(id)]),
);
