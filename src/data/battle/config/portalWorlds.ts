import type { BattleConfig } from "./types";
import { PORTAL_WORLDS } from "@/data/scene/portalWorlds";
import {
  CHIEF_WORLD_IDS,
  WORLD_CHIEFS,
  getWorldBattleRoute,
  getWorldFlag,
  type ChiefWorldId,
} from "@/data/scene/worldChiefs";
import { getNpcDisplayName } from "@/data/npc/displayNames";
import { backgroundAudioPath } from "@/utils/paths";

const configKey = (worldId: string) => `portal_${worldId}`;

type WorldBattleAudio = {
  audioSrc: string;
  phase2AudioSrc?: string;
};

const WORLD_BATTLE_AUDIO: Record<ChiefWorldId, WorldBattleAudio> = {
  jibaro: {
    audioSrc: backgroundAudioPath("battle/kyrie-death-note.mp3"),
    phase2AudioSrc: backgroundAudioPath("battle/phase2/AbyssWatchers.webm"),
  },
  dracula: {
    audioSrc: backgroundAudioPath("worlds/CastlevaniaBloodyTears.m4a"),
  },
  jujutsu: {
    audioSrc: backgroundAudioPath("worlds/JjkSpecialz.webm"),
  },
  nanatsu: {
    audioSrc: backgroundAudioPath("worlds/NanatsuEscanorTheme.mp3"),
  },
  harryPotter: {
    audioSrc: backgroundAudioPath("worlds/HarryPotterHedwigsTheme.webm"),
  },
  draconicum: {
    audioSrc: backgroundAudioPath("worlds/SkyrimDragonborn.mp3"),
  },
  jojo: {
    audioSrc: backgroundAudioPath("worlds/JojoStardustCrusaders.mp3"),
  },
  bleach: {
    audioSrc: backgroundAudioPath("worlds/BleachClavarLaEspada.m4a"),
    phase2AudioSrc: backgroundAudioPath("battle/phase2/BleachTreachery.mp3"),
  },
  dragonBall: {
    audioSrc: backgroundAudioPath("worlds/DbsUltimateBattleInst.m4a"),
    phase2AudioSrc: backgroundAudioPath("battle/phase2/DbsUltimateBattleBr.mp3"),
  },
  fate: {
    audioSrc: backgroundAudioPath("worlds/FateEmiyaTheme.m4a"),
  },
  supernatural: {
    audioSrc: backgroundAudioPath("worlds/SupernaturalWaywardSon.m4a"),
  },
  transcendent: {
    audioSrc: backgroundAudioPath("battle/EldenRingFinalBattle.mp3"),
  },
};

function getWorldName(worldId: string): string {
  return PORTAL_WORLDS.find(({ id }) => id === worldId)?.name ?? worldId;
}

/** A luta com o chefe de cada mundo; vencer devolve o jogador ao mapa dele. */
export const portalWorldConfigs: Record<string, BattleConfig> =
  Object.fromEntries(
    CHIEF_WORLD_IDS.map((worldId) => {
      const { npcType, background } = WORLD_CHIEFS[worldId];
      const { audioSrc, phase2AudioSrc } = WORLD_BATTLE_AUDIO[worldId];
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
          audioSrc,
          phase2AudioSrc,
        } satisfies BattleConfig,
      ];
    }),
  );

export const portalWorldRoutes: Record<string, string> = Object.fromEntries(
  CHIEF_WORLD_IDS.map((id) => [getWorldBattleRoute(id), configKey(id)]),
);
