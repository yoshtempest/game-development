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
    audioSrc: backgroundAudioPath("battle/breakbot.mp3"),
  },
  pvp: {
    npcType: "dummy",
    redirectTo: "/jomasioentrance/one",
    victoryDescription: "Duelo PvP",
    background: sceneBackgrounds.CombatTutorial,
    audioSrc: backgroundAudioPath("battle/Tekken7.mp3"),
  },
  rickToxico: {
    npcType: "rickToxico",
    onVictory: ({ navigate, setFlag }) => {
      setFlag("rickToxico");
      void navigate(-1);
    },
    victoryDescription: "Você derrotou o Rick Tóxico",
    background: sceneBackgrounds.ToxicSwampBattle,
    audioSrc: backgroundAudioPath("battle/RickAndMortyMetal.mp3"),
  },
  mahoraga: {
    npcType: "mahoraga",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription:
      "Você exorcizou o Mahoraga antes que a roda girasse de novo",
    background: sceneBackgrounds.CafeteriaBattle,
    audioSrc: backgroundAudioPath("battle/JjkThunderclap.webm"),
    phase2AudioSrc: backgroundAudioPath("battle/MalevolentShrine.webm"),
  },
  baal: {
    npcType: "baal",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "Você apagou as velas do Baal",
    background: sceneBackgrounds.HellRoomBattle,
    audioSrc: backgroundAudioPath("battle/TheOnlyThingTheyFearIsYou.mp3"),
    phase2AudioSrc: backgroundAudioPath("battle/BuryTheLight.webm"),
  },
  trueVandinha: {
    npcType: "trueVandinha",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "Você encontrou a Verdadeira Vandinha",
    background: sceneBackgrounds.PcRoomBattle,
    audioSrc: backgroundAudioPath("worlds/JojoKiraTheme.m4a"),
    phase2AudioSrc: backgroundAudioPath("battle/phase2/BleachTreachery.mp3"),
  },
  evilMorty: {
    npcType: "evilMorty",
    onVictory: ({ navigate, setFlag }) => {
      setFlag("evilMorty");
      void navigate(-1);
    },
    victoryDescription: "Você derrotou o Evil Morty",
    background: sceneBackgrounds.PcRoomBattle,
    audioSrc: backgroundAudioPath("battle/EvilMortyEpic.m4a"),
    phase2AudioSrc: backgroundAudioPath("battle/RickAndMortyMetal.mp3"),
  },
  doofusJerry: {
    npcType: "doofusJerry",
    onVictory: ({ navigate, setFlag }) => {
      setFlag("doofusJerry");
      void navigate(-1);
    },
    victoryDescription: "Você derrotou o Doofus Jerry",
    background: sceneBackgrounds.PcRoomBattle,
    audioSrc: backgroundAudioPath("battle/abyssEkko.mp3"),
  },
  hungryFish: {
    npcType: "hungryFish",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "O peixe voltou para a água, sem o jantar",
    background: sceneBackgrounds.FootballCourtBattle,
    audioSrc: backgroundAudioPath("battle/OnePieceRemix.m4a"),
  },
  leviathan: {
    npcType: "leviathan",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "Você derrotou o Leviathan",
    background: sceneBackgrounds.FootballCourtBattle,
    audioSrc: backgroundAudioPath("battle/AbandonShip.mp3"),
    phase2AudioSrc: backgroundAudioPath("battle/TheOpenedWay.mp3"),
  },
  otherSelf: {
    npcType: "otherSelf",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "Só sobrou 1 de vocês 2",
    background: sceneBackgrounds.HallCenterBattle,
    audioSrc: backgroundAudioPath("battle/BuryTheLight.webm"),
    phase2AudioSrc: backgroundAudioPath("battle/LifeForce.mp3"),
  },
  rickPrime: {
    npcType: "rickPrime",
    onVictory: ({ navigate }) => {
      void navigate(-1);
    },
    victoryDescription: "Rick Prime perdeu a paciência... e a luta.",
    background: sceneBackgrounds.CombatTutorial,
    audioSrc: backgroundAudioPath("battle/RickAndMortyMetal.mp3"),
    phase2AudioSrc: backgroundAudioPath("battle/EvilMortyEpic.m4a"),
  },
  shibuyaSukuna: {
    npcType: "sukuna",
    onVictory: ({ navigate, setFlag }) => {
      setFlag("natsukiUnlocked");
      void navigate(-1);
    },
    victoryDescription:
      "Você subjugou Sukuna (20 Dedos) na luta de domínio e desbloqueou Natsuki!",
    background: sceneBackgrounds.CafeteriaBattle,
    audioSrc: backgroundAudioPath("worlds/JjkSpecialz.webm"),
    phase2AudioSrc: backgroundAudioPath("battle/MalevolentShrine.webm"),
  },
};
