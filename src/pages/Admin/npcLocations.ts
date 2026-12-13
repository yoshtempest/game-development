import { BRODICLASS_SCENES } from "@/scenes/brodiclass";
import { CAFETERIA_SCENES } from "@/scenes/cafeteria";
import { CANTINA_SCENES } from "@/scenes/cantina";
import { DIRECTOR_SCENES } from "@/scenes/director";
import { FOOTBALLCOURT_SCENES } from "@/scenes/footballCourt";
import { HALL_SCENES } from "@/scenes/hall";
import { HELLROOM_SCENES } from "@/scenes/hellroom";
import { JOMASIO_ENTRANCE_SCENES } from "@/scenes/jomasioEntrance";
import { LIBRARY_SCENES } from "@/scenes/library";
import { PCROOM_SCENES } from "@/scenes/pcroom";
import { getNpcDisplayName } from "@/data/npc/displayNames";
import type { SceneNPCData } from "@/utils/types/maps/exploreScene";

export type NpcLocationEntry = {
  name: string;
  npcId: string;
  sceneId: string;
  route: string;
  gridX: number;
  gridY: number;
};

type SceneGroup = {
  routePrefix: string;
  scenes: Partial<Record<string, { npcs?: SceneNPCData[] }>>;
};

const SCENE_GROUPS: SceneGroup[] = [
  { routePrefix: "/brodi", scenes: BRODICLASS_SCENES },
  { routePrefix: "/cafeteria", scenes: CAFETERIA_SCENES },
  { routePrefix: "/cantina", scenes: CANTINA_SCENES },
  { routePrefix: "/director", scenes: DIRECTOR_SCENES },
  { routePrefix: "/footballCourt", scenes: FOOTBALLCOURT_SCENES },
  { routePrefix: "/hall", scenes: HALL_SCENES },
  { routePrefix: "/hellroom", scenes: HELLROOM_SCENES },
  { routePrefix: "/jomasioEntrance", scenes: JOMASIO_ENTRANCE_SCENES },
  { routePrefix: "/library", scenes: LIBRARY_SCENES },
  { routePrefix: "/pcroom", scenes: PCROOM_SCENES },
];

function titleFromId(value: string): string {
  return value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function npcNameFromSrc(src: unknown): string | null {
  if (typeof src !== "string") return null;
  // exemplos: /assets/npc/jailson/default.webp ou paths resolvidos com /jailson/
  const match = src.match(/\/npc\/([^/]+)\//) ?? src.match(/\/npcs\/[^/]+\/([^/]+)\//);
  if (!match?.[1]) return null;
  return match[1];
}

function resolveNpcName(npc: SceneNPCData): { name: string; npcId: string } {
  const id = npc.id ?? npcNameFromSrc(npc.src) ?? "npc";
  const display = getNpcDisplayName(id);
  return {
    npcId: id,
    name: display && display !== id ? display : titleFromId(id),
  };
}

function buildNpcLocations(): NpcLocationEntry[] {
  const entries: NpcLocationEntry[] = [];

  for (const group of SCENE_GROUPS) {
    for (const [sceneId, scene] of Object.entries(group.scenes)) {
      if (!scene?.npcs) continue;
      for (const npc of scene.npcs) {
        const { name, npcId } = resolveNpcName(npc);
        entries.push({
          name,
          npcId,
          sceneId,
          route: `${group.routePrefix}/${sceneId}`,
          gridX: npc.gridX,
          gridY: npc.gridY,
        });
      }
    }
  }

  return entries.sort((a, b) => a.name.localeCompare(b.name, "pt-BR") || a.route.localeCompare(b.route));
}

export const NPC_LOCATIONS: NpcLocationEntry[] = buildNpcLocations();
