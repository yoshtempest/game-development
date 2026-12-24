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
 * Os mundos, do mais fácil ao mais difícil. Reúnem chefes que não tinham
 * caminho no mapa: os primordiais, os Ricks e outros reis sem reino pronto.
 *
 * Na sala eles formam três fileiras (y 11, 7 e 3), nas colunas 2, 5, 11 e 14:
 * quanto mais longe da saída, maior o nível. A coluna 8 é o corredor, e o
 * último mundo fica no fim dela, de frente para quem entra. `id` não se repete:
 * é ele que faz a rota da luta.
 */
export const PORTAL_WORLDS = [
  {
    id: "nazarick",
    name: "Jibaro",
    npcType: "ains",
    minLevel: 15,
    gridX: 2,
    gridY: 11,
    background: sceneBackgrounds.HellRoomBattle,
  },
  {
    id: "toxic",
    name: "Dracula",
    npcType: "rickToxico",
    minLevel: 25,
    gridX: 5,
    gridY: 11,
    background: sceneBackgrounds.CafeteriaBattle,
  },
  {
    id: "pigKingdom",
    name: "Jujutsu",
    npcType: "technoblade",
    minLevel: 35,
    gridX: 11,
    gridY: 11,
    background: sceneBackgrounds.FootballCourtBattle,
  },
  {
    id: "underTheHeavens",
    name: "Nanatsu no Taizai",
    npcType: "theStrongestManUnderTheHeavens",
    minLevel: 45,
    gridX: 14,
    gridY: 11,
    background: sceneBackgrounds.CombatTutorial,
  },
  {
    id: "harryPotter",
    name: "Harry Potter",
    npcType: "theStrongestManUnderTheHeavens",
    minLevel: 50,
    gridX: 2,
    gridY: 7,
    background: sceneBackgrounds.CombatTutorial,
  },
  {
    id: "draconicum",
    name: "Draconicum Domain",
    npcType: "theStrongestManUnderTheHeavens",
    minLevel: 55,
    gridX: 5,
    gridY: 7,
    background: sceneBackgrounds.CombatTutorial,
  },
  {
    id: "cursedLands",
    name: "Jojo",
    npcType: "theBlackKnight",
    minLevel: 65,
    gridX: 11,
    gridY: 7,
    background: sceneBackgrounds.HellRoomBattle,
  },
  {
    id: "citadel",
    name: "Bleach",
    npcType: "evilMorty",
    minLevel: 70,
    gridX: 14,
    gridY: 7,
    background: sceneBackgrounds.PcRoomBattle,
  },
  {
    id: "devoured",
    name: "Dragon Ball",
    npcType: "theDevourerOfWorlds",
    minLevel: 75,
    gridX: 2,
    gridY: 3,
    background: sceneBackgrounds.FootballCourtBattle,
  },
  {
    id: "workshop",
    name: "Fate",
    npcType: "theMasterPiece",
    minLevel: 80,
    gridX: 5,
    gridY: 3,
    background: sceneBackgrounds.LibraryBattle,
  },
  {
    id: "unnamed",
    name: "Supernatural",
    npcType: "untrackedMonster",
    minLevel: 85,
    gridX: 11,
    gridY: 3,
    background: sceneBackgrounds.PcRoomBattle,
  },
  {
    id: "chaos",
    name: "Rick and Morty",
    npcType: "theChaosCreator",
    minLevel: 90,
    gridX: 14,
    gridY: 3,
    background: sceneBackgrounds.HellRoomBattle,
  },
  {
    id: "endless",
    name: "Plano transcendente",
    npcType: "ouroboros",
    minLevel: 100,
    gridX: 8,
    gridY: 3,
    background: sceneBackgrounds.HallCenterBattle,
  },
] as const satisfies readonly PortalWorld[];

/** Giro de matiz do portal: uma cor por mundo, igualmente separadas. */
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
