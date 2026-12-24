import type { NpcType } from "@/data/npc/npc";
import { sceneBackgrounds } from "@/data/scene/background";

/**
 * Um mundo atrás de um portal da sala do Doofus Rick. Ainda não há mapa para
 * explorar nesses mundos, então o portal leva direto a quem manda lá.
 */
export type PortalWorld = {
  id: string;
  name: string;
  npcType: NpcType;
  /** Nível do personagem para o portal deixar passar (issue #445). */
  minLevel: number;
  gridX: number;
  gridY: number;
  background: string;
};

/**
 * Os doze mundos, do mais fácil ao mais difícil. Reúnem chefes que não tinham
 * caminho no mapa: os primordiais, os Ricks e outros reis sem reino pronto.
 */
export const PORTAL_WORLDS = [
  {
    id: "nazarick",
    name: "Grande Tumba",
    npcType: "ains",
    minLevel: 15,
    gridX: 2,
    gridY: 11,
    background: sceneBackgrounds.HellRoomBattle,
  },
  {
    id: "toxic",
    name: "Mundo Tóxico",
    npcType: "rickToxico",
    minLevel: 25,
    gridX: 2,
    gridY: 7,
    background: sceneBackgrounds.CafeteriaBattle,
  },
  {
    id: "pigKingdom",
    name: "Reino dos Porcos",
    npcType: "technoblade",
    minLevel: 35,
    gridX: 2,
    gridY: 3,
    background: sceneBackgrounds.FootballCourtBattle,
  },
  {
    id: "underTheHeavens",
    name: "Abaixo dos Céus",
    npcType: "theStrongestManUnderTheHeavens",
    minLevel: 45,
    gridX: 5,
    gridY: 3,
    background: sceneBackgrounds.CombatTutorial,
  },
  {
    id: "cursedLands",
    name: "Terras Amaldiçoadas",
    npcType: "theBlackKnight",
    minLevel: 50,
    gridX: 8,
    gridY: 3,
    background: sceneBackgrounds.HellRoomBattle,
  },
  {
    id: "citadel",
    name: "Cidadela",
    npcType: "evilMorty",
    minLevel: 55,
    gridX: 11,
    gridY: 3,
    background: sceneBackgrounds.PcRoomBattle,
  },
  {
    id: "devoured",
    name: "Mundo Devorado",
    npcType: "theDevourerOfWorlds",
    minLevel: 60,
    gridX: 14,
    gridY: 3,
    background: sceneBackgrounds.FootballCourtBattle,
  },
  {
    id: "workshop",
    name: "Ateliê Perfeito",
    npcType: "theMasterPiece",
    minLevel: 65,
    gridX: 14,
    gridY: 7,
    background: sceneBackgrounds.LibraryBattle,
  },
  {
    id: "unnamed",
    name: "Mundo ???",
    npcType: "untrackedMonster",
    minLevel: 70,
    gridX: 14,
    gridY: 11,
    background: sceneBackgrounds.PcRoomBattle,
  },
  {
    id: "nightmare",
    name: "Pesadelo",
    npcType: "theFirstNightmare",
    minLevel: 80,
    gridX: 11,
    gridY: 7,
    background: sceneBackgrounds.JailsonHallBattle,
  },
  {
    id: "chaos",
    name: "Caos",
    npcType: "theChaosCreator",
    minLevel: 90,
    gridX: 5,
    gridY: 7,
    background: sceneBackgrounds.HellRoomBattle,
  },
  {
    id: "endless",
    name: "Ciclo Sem Fim",
    npcType: "ouroboros",
    minLevel: 100,
    gridX: 8,
    gridY: 6,
    background: sceneBackgrounds.HallCenterBattle,
  },
] as const satisfies readonly PortalWorld[];

/** Giro de matiz do portal: doze mundos, doze cores igualmente separadas. */
export function getPortalHue(index: number): number {
  return (index * 360) / PORTAL_WORLDS.length;
}

const WORLD_ROUTE_PREFIX = "/battle/world/";

export function getPortalWorldRoute(worldId: string): string {
  return `${WORLD_ROUTE_PREFIX}${worldId}`;
}

export function getPortalWorldByRoute(route: string): PortalWorld | undefined {
  return PORTAL_WORLDS.find(({ id }) => getPortalWorldRoute(id) === route);
}
