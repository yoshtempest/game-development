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
import { PROFESSOR_ROOM_SCENES } from "@/scenes/professorRoom";
import { getNpcDisplayName } from "@/data/npc/displayNames";
import {
  RICK_PRIME_DEFAULT_SCENE_PATH,
  RICK_PRIME_SCENE_POOL,
} from "@/gameRules/npc/rickPrimePodcast";
import { npcPath } from "@/utils/paths";
import type { SceneNPCData } from "@/utils/types/maps/exploreScene";

export type NpcLocationEntry = {
  name: string;
  npcId: string;
  sceneId: string;
  route: string;
  gridX: number;
  gridY: number;
  image?: string;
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
  { routePrefix: "/professorRoom", scenes: PROFESSOR_ROOM_SCENES },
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

function resolveNpcImage(npc: SceneNPCData): string | undefined {
  if (typeof npc.src === "string") return npc.src;
  if (typeof npc.src === "function") {
    try {
      const result = npc.src({} as never);
      return typeof result === "string" ? result : undefined;
    } catch {
      return undefined;
    }
  }
  return undefined;
}

function resolveNpcName(npc: SceneNPCData): { name: string; npcId: string } {
  const id = npc.id ?? npcNameFromSrc(npc.src) ?? "npc";
  const display = getNpcDisplayName(id);
  return {
    npcId: id,
    name: display && display !== id ? display : titleFromId(id),
  };
}

const RICK_PRIME_SPAWNS: Record<string, { gridX: number; gridY: number }> = {
  "/jomasioEntrance/one": { gridX: 5, gridY: 8 },
  "/hall/one": { gridX: 2, gridY: 6 },
  "/cafeteria/one": { gridX: 3, gridY: 6 },
  "/cantina/one": { gridX: 3, gridY: 6 },
  "/cantina/four": { gridX: 3, gridY: 6 },
  "/brodiclass/one": { gridX: 2, gridY: 6 },
  "/library/one": { gridX: 2, gridY: 6 },
  "/library/two": { gridX: 2, gridY: 6 },
};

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
          image: resolveNpcImage(npc),
        });
      }
    }
  }

  // Rick Prime é injetado por hook (posição dinâmica). Lista os spawns possíveis.
  const seen = new Set<string>();
  for (const route of RICK_PRIME_SCENE_POOL) {
    if (seen.has(route)) continue;
    seen.add(route);
    const spawn = RICK_PRIME_SPAWNS[route] ?? { gridX: 2, gridY: 6 };
    const parts = route.split("/").filter(Boolean);
    const sceneId = parts[1] ?? route;
    entries.push({
      name: "Rick Prime (dinâmico)",
      npcId: "rickPrime",
      sceneId,
      route,
      gridX: spawn.gridX,
      gridY: spawn.gridY,
      image: npcPath("/rickPrime/default.webp"),
    });
  }
  // Garante a cena padrão caso não esteja no pool.
  if (!seen.has(RICK_PRIME_DEFAULT_SCENE_PATH)) {
    const route = RICK_PRIME_DEFAULT_SCENE_PATH;
    const spawn = RICK_PRIME_SPAWNS[route] ?? { gridX: 2, gridY: 7 };
    const parts = route.split("/").filter(Boolean);
    entries.push({
      name: "Rick Prime (dinâmico)",
      npcId: "rickPrime",
      sceneId: parts[1] ?? route,
      route,
      gridX: spawn.gridX,
      gridY: spawn.gridY,
      image: npcPath("/rickPrime/default.webp"),
    });
  }

  return entries.sort((a, b) => a.name.localeCompare(b.name, "pt-BR") || a.route.localeCompare(b.route));
}

export const NPC_LOCATIONS: NpcLocationEntry[] = buildNpcLocations();
