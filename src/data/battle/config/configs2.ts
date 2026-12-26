import type { BattleConfig } from "./types";
import { sceneBackgrounds } from "@/data/scene/background";
import { backgroundAudioPath } from "@/utils/paths";
import { GUARD_BATTLE_ROUTES, HALL_ROUTES } from "@/scenes/shared/routes";
import {
  ROCKY_FIELD_MAP,
} from "@/data/battle/maps";



/** Configs de batalha agrupadas para manter o arquivo principal enxuto. */
export const battleConfigs2: Record<string, BattleConfig> = {
  pcroomOne: {
    npcType: "hungryDeath",
    redirectTo: "/pcroom/two",
    onVictory: ({ setFlag }) => {
      setFlag("hungryDeath");
    },
    victoryDescription: "Você derrotou um morto de fome!",
    background: sceneBackgrounds.PcRoomBattle,
    audioSrc: backgroundAudioPath("/battle/StreetFighter5KenTheme.m4a"),
  },
  pcroomTwo: {
    npcType: "vandinhaFragment",
    redirectTo: "/pcroom/four",
    onVictory: ({ setFlag }) => {
      setFlag("vandinhaFragment");
    },
    victoryDescription: "Você derrotou um fragmento de Vandinha",
    background: sceneBackgrounds.PcRoomBattle,
    audioSrc: backgroundAudioPath("/battle/StreetFighter5KenTheme.m4a"),
  },
  /**
   * Denis (#301) ateia fogo na papelada da diretoria: a arena queima a batalha
   * inteira (`ARENA_BURN_FRACTION`). Volta para a diretoria ao vencer.
   */
  director: {
    npcType: "denis",
    redirectTo: "/director/one",
    onVictory: ({ setFlag }) => {
      setFlag("denis");
    },
    victoryDescription: "Você apagou o fogo e o Denis, mané como sempre",
    background: sceneBackgrounds.DirectorBattle,
    audioSrc: backgroundAudioPath("/battle/StreetFighter5KenTheme.m4a"),
  },
  pcroomThree: {
    npcType: "hungryKing",
    redirectTo: "/pcroom/seven",
    onVictory: ({ setFlag }) => {
      setFlag("hungryKing");
      setFlag("samurionUnlocked");
    },
    victoryDescription:
      "Você salvou Samurion de seu próprio culto de mortos de fome",
    background: sceneBackgrounds.PcRoomBattle,
    audioSrc: backgroundAudioPath("/battle/StreetFighter5KenTheme.m4a"),
  },
  goat: {
    npcType: "goat",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "Você derrotou um bode!",
    background: sceneBackgrounds.CantinaBattle,
    audioSrc: backgroundAudioPath("/battle/StreetFighter5KenTheme.m4a"),
  },
  hungry: {
    npcType: "hungryDeath",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "Você derrotou 'Jhow Simar, o Vigia'",
    background: sceneBackgrounds.LibraryBattle,
    audioSrc: backgroundAudioPath("/battle/OriginalConcept.mp3"),
  },
  jhowsimar: {
    npcType: "jhowsimar",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "Você derrotou 'Jhow Simar, o Vigia'",
    background: sceneBackgrounds.CantinaBattle,
    audioSrc: backgroundAudioPath("/battle/StreetFighter5KenTheme.m4a"),
    map: ROCKY_FIELD_MAP,
  },
  vigiaJoao: {
    npcType: "vigiaJoao",
    onVictory: ({ setFlag, navigate }) => {
      setFlag("vigiaJoao");
      void navigate(HALL_ROUTES.JAILSON_ONE, {
        state: { from: GUARD_BATTLE_ROUTES.JOAO },
      });
    },
    victoryDescription: "Você derrotou 'João, o Vigia da Sala dos Professores'",
    background: sceneBackgrounds.JailsonHallBattle,
    audioSrc: backgroundAudioPath("/battle/StreetFighter5KenTheme.m4a"),
  },
};
