import type { NpcType } from "@/data/npc/npc";
import { sceneBackgrounds } from "@/data/scene/background";
import type { PortalWorldId } from "@/data/scene/portalWorlds";

/** A Cidadela tem missões e chefes próprios (`data/scene/citadel.ts`). */
export type ChiefWorldId = Exclude<PortalWorldId, "rickAndMorty">;

export type WorldChief = {
  npcType: NpcType;
  /** Pose de quem não tem `default.webp`. */
  pose?: string;
  /** Troca o nível de `NPC_LEVELS` por um do tamanho da trava do portal. */
  level?: number;
  background: string;
};

/** Quem o conselho dos vilões deixou mandando em cada mundo. */
export const WORLD_CHIEFS: Record<ChiefWorldId, WorldChief> = {
  jibaro: { npcType: "ains", background: sceneBackgrounds.HellRoomBattle },
  dracula: {
    npcType: "theFirstNightmare",
    level: 30,
    background: sceneBackgrounds.CafeteriaBattle,
  },
  jujutsu: {
    npcType: "technoblade",
    pose: "right",
    background: sceneBackgrounds.FootballCourtBattle,
  },
  nanatsu: {
    npcType: "theStrongestManUnderTheHeavens",
    background: sceneBackgrounds.CombatTutorial,
  },
  harryPotter: {
    npcType: "theStrongestManUnderTheHeavens",
    level: 50,
    background: sceneBackgrounds.CombatTutorial,
  },
  draconicum: {
    npcType: "theStrongestManUnderTheHeavens",
    level: 55,
    background: sceneBackgrounds.CombatTutorial,
  },
  jojo: {
    npcType: "theBlackKnight",
    background: sceneBackgrounds.HellRoomBattle,
  },
  bleach: {
    npcType: "theChaosCreator",
    level: 75,
    background: sceneBackgrounds.PcRoomBattle,
  },
  dragonBall: {
    npcType: "theDevourerOfWorlds",
    background: sceneBackgrounds.FootballCourtBattle,
  },
  fate: {
    npcType: "theMasterPiece",
    background: sceneBackgrounds.LibraryBattle,
  },
  supernatural: {
    npcType: "untrackedMonster",
    background: sceneBackgrounds.PcRoomBattle,
  },
  transcendent: {
    npcType: "ouroboros",
    background: sceneBackgrounds.HallCenterBattle,
  },
};

export const CHIEF_WORLD_IDS = Object.keys(WORLD_CHIEFS) as ChiefWorldId[];

/** Onde os dois ficam no mapa do mundo, longe da entrada e da saída. */
export const WORLD_DOOFUS_SPOT = { x: 5, y: 7 } as const;
export const WORLD_CHIEF_SPOT = { x: 11, y: 7 } as const;

export function getWorldBattleRoute(worldId: ChiefWorldId): string {
  return `/battle/world/${worldId}`;
}

/** Flag de chefe vencido, que é também o id da missão do mundo. */
export function getWorldFlag(worldId: ChiefWorldId) {
  return `world_${worldId}` as const;
}
