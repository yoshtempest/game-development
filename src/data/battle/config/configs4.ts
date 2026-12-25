import type { BattleConfig } from "./types";
import { sceneBackgrounds } from "@/data/scene/background";
import { backgroundAudioPath } from "@/utils/paths";



/** Configs de batalha agrupadas para manter o arquivo principal enxuto. */
export const battleConfigs4: Record<string, BattleConfig> = {
  training: {
    npcType: "dummy",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "Modo Treino",
    background: sceneBackgrounds.CombatTutorial,
    audioSrc: backgroundAudioPath("/battle/StreetFighter5KenTheme.m4a"),
  },
  pvp: {
    npcType: "dummy",
    redirectTo: "/jomasioentrance/one",
    victoryDescription: "Duelo PvP",
    background: sceneBackgrounds.CombatTutorial,
    audioSrc: backgroundAudioPath("/battle/StreetFighter5KenTheme.m4a"),
  },
  rickToxico: {
    npcType: "rickToxico",
    onVictory: ({ navigate, setFlag }) => {
      setFlag("rickToxico");
      void navigate(-1);
    },
    victoryDescription: "Você derrotou o Rick Tóxico",
    background: sceneBackgrounds.ToxicSwampBattle,
    audioSrc: backgroundAudioPath("/battle/StreetFighter5KenTheme.m4a"),
  },
  mahoraga: {
    npcType: "mahoraga",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription:
      "Você exorcizou o Mahoraga antes que a roda girasse de novo",
    background: sceneBackgrounds.CafeteriaBattle,
    audioSrc: backgroundAudioPath("/battle/DarkSouls.m4a"),
  },
  baal: {
    npcType: "baal",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "Você apagou as velas do Baal",
    background: sceneBackgrounds.HellRoomBattle,
    audioSrc: backgroundAudioPath("/battle/DarkSouls.m4a"),
  },
  trueVandinha: {
    npcType: "trueVandinha",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "Você encontrou a Verdadeira Vandinha",
    background: sceneBackgrounds.PcRoomBattle,
    audioSrc: backgroundAudioPath("/battle/Jojo.m4a"),
  },
  evilMorty: {
    npcType: "evilMorty",
    onVictory: ({ navigate, setFlag }) => {
      setFlag("evilMorty");
      void navigate(-1);
    },
    victoryDescription: "Você derrotou o Evil Morty",
    background: sceneBackgrounds.PcRoomBattle,
    audioSrc: backgroundAudioPath("/battle/Jojo.m4a"),
  },
  doofusJerry: {
    npcType: "doofusJerry",
    onVictory: ({ navigate, setFlag }) => {
      setFlag("doofusJerry");
      void navigate(-1);
    },
    victoryDescription: "Você derrotou o Doofus Jerry",
    background: sceneBackgrounds.PcRoomBattle,
    audioSrc: backgroundAudioPath("/battle/StreetFighter5KenTheme.m4a"),
  },
  hungryFish: {
    npcType: "hungryFish",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "O peixe voltou para a água, sem o jantar",
    background: sceneBackgrounds.FootballCourtBattle,
    audioSrc: backgroundAudioPath("/battle/StreetFighter5KenTheme.m4a"),
  },
  leviathan: {
    npcType: "leviathan",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "Você derrotou o Leviathan",
    background: sceneBackgrounds.FootballCourtBattle,
    audioSrc: backgroundAudioPath("/battle/StreetFighter5KenTheme.m4a"),
  },
  otherSelf: {
    npcType: "otherSelf",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "Só sobrou 1 de vocês 2",
    background: sceneBackgrounds.HallCenterBattle,
    audioSrc: backgroundAudioPath("/battle/DarkSouls.m4a"),
  },
  rickPrime: {
    npcType: "rickPrime",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "Rick Prime perdeu a paciência... e a luta.",
    background: sceneBackgrounds.CombatTutorial,
    audioSrc: backgroundAudioPath("/battle/StreetFighter5KenTheme.m4a"),
  },
};
