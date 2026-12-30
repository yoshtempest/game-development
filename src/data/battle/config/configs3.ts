import type { BattleConfig } from "./types";
import { sceneBackgrounds } from "@/data/scene/background";
import { backgroundAudioPath } from "@/utils/paths";
import {
  GUARD_BATTLE_ROUTES,
  HALL_ROUTES,
  LIBRARY_ROUTES,
} from "@/scenes/shared/routes";
import {
  TWIN_PLATFORMS_MAP,
} from "@/data/battle/maps";



/** Configs de batalha agrupadas para manter o arquivo principal enxuto. */
export const battleConfigs3: Record<string, BattleConfig> = {
  vigiaJoaquim: {
    npcType: "vigiaJoaquim",
    onVictory: ({ setFlag, navigate }) => {
      setFlag("vigiaJoaquim");
      void navigate(HALL_ROUTES.THIRD_CLASS, {
        state: { from: GUARD_BATTLE_ROUTES.JOAQUIM },
      });
    },
    victoryDescription: "Você derrotou 'Joaquim, o Vigia da Biblioteca'",
    background: sceneBackgrounds.LibraryBattle,
    audioSrc: backgroundAudioPath("battle/MgsEncounter.m4a"),
  },
  vigiaLando: {
    npcType: "vigiaLando",
    onVictory: ({ setFlag, navigate }) => {
      setFlag("vigiaLando");
      void navigate(LIBRARY_ROUTES.THREE, {
        state: { from: GUARD_BATTLE_ROUTES.LANDO },
      });
    },
    victoryDescription: "Você derrotou 'Landô, o Vigia da Passagem Secreta'",
    background: sceneBackgrounds.LibraryBattle,
    audioSrc: backgroundAudioPath("battle/MgsEncounter.m4a"),
  },
  hungryDog: {
    npcType: "hungryDog",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "Você derrotou um cão morto de fome!",
    background: sceneBackgrounds.FootballCourtBattle,
    audioSrc: backgroundAudioPath("battle/PokemonOmega.mp3"),
  },
  piupiu: {
    npcType: "piupiu",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "Você derrotou um Pinto!",
    background: sceneBackgrounds.CafeteriaBattle,
    audioSrc: backgroundAudioPath(
      "battle/GuiltyGear/MaysThemeBlueWaterSky.mp3",
    ),
  },
  rice: {
    npcType: "rice",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "Você derrotou um Bolinho de arroz!",
    background: sceneBackgrounds.CafeteriaBattle,
    audioSrc: backgroundAudioPath("battle/StreetFighter5KenTheme.m4a"),
    map: TWIN_PLATFORMS_MAP,
  },
  manim: {
    npcType: "manim",
    onVictory: ({ setFlag, navigate }) => {
      setFlag("manim");
      void navigate(-1);
    },
    victoryDescription: "Você derrotou Manim, tá bom?",
    background: sceneBackgrounds.HallCenterBattle,
    audioSrc: backgroundAudioPath("battle/BreakingBadRemix.mp3"),
    phase2AudioSrc: backgroundAudioPath("battle/phase2/BleachTreachery.mp3"),
  },
  technoblade: {
    npcType: "technoblade",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "Você derrotou o rei",
    background: sceneBackgrounds.CantinaBattle,
    audioSrc: backgroundAudioPath("battle/PigstepRemix.m4a"),
    map: TWIN_PLATFORMS_MAP,
  },
  vandinha: {
    npcType: "vandinhaFragment",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    background: sceneBackgrounds.PcRoomBattle,
    victoryDescription: "Você derrotou um fragmento de Vandinha",
    audioSrc: backgroundAudioPath("battle/Jojo.m4a"),
  },
};
