import type { BattleConfig } from "./types";
import { sceneBackgrounds } from "@/data/scene/background";
import { backgroundAudioPath } from "@/utils/paths";
import {
  CENTER_ROCK_MAP,
  ROCKY_FIELD_MAP,
} from "@/data/battle/maps";



/** Configs de batalha agrupadas para manter o arquivo principal enxuto. */
export const battleConfigs1: Record<string, BattleConfig> = {
  cafeteria: {
    npcType: "deise",
    redirectTo: "/cafeteria/one",
    onVictory: ({ setFlag }) => {
      setFlag("deise");
    },
    victoryDescription: "Você derrotou Deise, a Lich imortal",
    background: sceneBackgrounds.CafeteriaBattle,
    audioSrc: backgroundAudioPath("/battle/DarkSouls.m4a"),
    introAudioSrc: "/battle/onePunch.mp3",
  },
  cantina: {
    npcType: "jhowsimar",
    redirectTo: "/cantina/one",
    onVictory: ({ setFlag }) => {
      setFlag("jhowsimar");
    },
    victoryDescription: "Você derrotou 'Jhow Simar, o Vigia'",
    background: sceneBackgrounds.CantinaBattle,
    audioSrc: backgroundAudioPath("/battle/StreetFighter5KenTheme.m4a"),
    map: ROCKY_FIELD_MAP,
  },
  hellroom: {
    npcType: "maugrelo",
    redirectTo: "/hellroom/three",
    onVictory: ({ setFlag }) => {
      setFlag("maugrelo");
    },
    victoryDescription:
      "Você derrotou Maugrelo, mas ele parece ter gostado de apanhar?",
    background: sceneBackgrounds.HellRoomBattle,
    audioSrc: backgroundAudioPath(
      "/battle/GuiltyGear/MaysThemeBlueWaterSky.mp3",
    ),
  },
  brodiclass: {
    npcType: "srGuaxinim",
    redirectTo: "/brodiclass/one",
    onVictory: ({ setFlag }) => {
      setFlag("srGuaxinim");
      setFlag("srGuaxinimUnlocked");
    },
    victoryDescription:
      "Você derrotou Sr.Guaxinim e se livrou momentaneamente da fúria de Baal.",
    background: sceneBackgrounds.BrodiClassBattle,
    audioSrc: backgroundAudioPath("/battle/SpiderDance.m4a"),
  },
  footballCourt: {
    npcType: "neimito",
    redirectTo: "/footballcourt/one",
    onVictory: ({ setFlag }) => {
      setFlag("neimito");
    },
    victoryDescription: "Você derrotou 'Neimito, o mestre do calor'",
    background: sceneBackgrounds.FootballCourtBattle,
    audioSrc: backgroundAudioPath("/battle/StreetFighter5KenTheme.m4a"),
    map: CENTER_ROCK_MAP,
  },
  hallJailson: {
    npcType: "slimita",
    redirectTo: "/hall/jailson-two",
    onVictory: ({ setFlag }) => {
      setFlag("slimita");
    },
    victoryDescription: "Você derrotou Slimita, a Paquera de Jailson",
    background: sceneBackgrounds.JailsonHallBattle,
    audioSrc: backgroundAudioPath("/battle/SpiderDance.m4a"),
  },
  hallCenter: {
    npcType: "planetarySisters",
    redirectTo: "/hall/center-two",
    onVictory: ({ setFlag }) => {
      setFlag("planetarySisters");
    },
    victoryDescription:
      "Você derrotou as Irmãs Planetárias e agora pode passar",
    background: sceneBackgrounds.HallCenterBattle,
    audioSrc: backgroundAudioPath("/battle/KickBack.mp3"),
  },
  hallPandemony: {
    npcType: "maurao",
    redirectTo: "/hall/pandemony/two",
    onVictory: ({ setFlag }) => {
      setFlag("maurao");
    },
    victoryDescription: "Você salvou Maurão da loucura",
    background: sceneBackgrounds.HallCenterBattle,
    audioSrc: backgroundAudioPath("/battle/KickBack.mp3"),
    introAudioSrc: "/battle/onePunchGuitar.mp3",
  },
};
