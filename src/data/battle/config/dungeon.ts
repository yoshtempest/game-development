import type { BattleConfig } from "./types";
import type { NpcType } from "@/data/npc/npc";
import { sceneBackgrounds } from "@/data/scene/background";
import { DUNGEON_MONSTERS, getDungeonBattleRoute } from "@/data/scene/dungeon";
import { getNpcDisplayName } from "@/data/npc/displayNames";
import { backgroundAudioPath } from "@/utils/paths";

const configKey = (npcType: string) => `dungeon_${npcType}`;

type DungeonAudio = {
  audioSrc: string;
  phase2AudioSrc?: string;
};

const DUNGEON_AUDIO: Partial<Record<NpcType, DungeonAudio>> = {
  figurantOfBaalCult: {
    audioSrc: backgroundAudioPath("battle/MantisLords.m4a"),
  },
  baiano: {
    audioSrc: backgroundAudioPath("battle/PokemonOmega.mp3"),
  },
  duque: {
    audioSrc: backgroundAudioPath("battle/GuiltyGear/Noontide.mp3"),
  },
  lupita: {
    audioSrc: backgroundAudioPath("battle/GuiltyGear/NoMercy.mp3"),
    phase2AudioSrc: backgroundAudioPath("battle/phase2/AbyssWatchers.webm"),
  },
  muyMacho: {
    audioSrc: backgroundAudioPath("battle/GuiltyGear/KeepYourselfAlive.mp3"),
    phase2AudioSrc: backgroundAudioPath("battle/phase2/DbsUltimateBattleBr.mp3"),
  },
};

/** Uma batalha por cela da masmorra (issue #83). */
export const dungeonConfigs: Record<string, BattleConfig> = Object.fromEntries(
  DUNGEON_MONSTERS.map(({ npcType, flag }) => {
    const audio = DUNGEON_AUDIO[npcType] ?? {
      audioSrc: backgroundAudioPath("battle/MantisLords.m4a"),
    };
    return [
      configKey(npcType),
      {
        npcType,
        onVictory: ({ setFlag, navigate }) => {
          setFlag(flag);
          void navigate(-1);
        },
        victoryDescription: `Masmorra: você derrotou ${getNpcDisplayName(npcType)}`,
        background: sceneBackgrounds.CombatTutorial,
        audioSrc: audio.audioSrc,
        phase2AudioSrc: audio.phase2AudioSrc,
      } satisfies BattleConfig,
    ];
  }),
);

export const dungeonRoutes: Record<string, string> = Object.fromEntries(
  DUNGEON_MONSTERS.map(({ npcType }) => [
    getDungeonBattleRoute(npcType),
    configKey(npcType),
  ]),
);
