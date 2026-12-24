import type { BattleConfig } from "./types";
import { sceneBackgrounds } from "@/data/scene/background";
import { DUNGEON_MONSTERS, getDungeonBattleRoute } from "@/data/scene/dungeon";
import { getNpcDisplayName } from "@/data/npc/displayNames";
import { backgroundAudioPath } from "@/utils/paths";

const configKey = (npcType: string) => `dungeon_${npcType}`;

/** Uma batalha por cela da masmorra (issue #83). */
export const dungeonConfigs: Record<string, BattleConfig> = Object.fromEntries(
  DUNGEON_MONSTERS.map(({ npcType, flag }) => [
    configKey(npcType),
    {
      npcType,
      onVictory: ({ setFlag, navigate }) => {
        setFlag(flag);
        void navigate(-1);
      },
      victoryDescription: `Masmorra: você derrotou ${getNpcDisplayName(npcType)}`,
      background: sceneBackgrounds.CombatTutorial,
      audioSrc: backgroundAudioPath("/battle/StreetFighter5KenTheme.m4a"),
    } satisfies BattleConfig,
  ]),
);

export const dungeonRoutes: Record<string, string> = Object.fromEntries(
  DUNGEON_MONSTERS.map(({ npcType }) => [
    getDungeonBattleRoute(npcType),
    configKey(npcType),
  ]),
);
