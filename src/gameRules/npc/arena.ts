import type { BattleObstacle } from "@/utils/types/maps/battle";
import type { NPCBattleState } from "@/utils/types/npc/npc";
import type {
  NpcArena,
  NpcArenaKind,
  NpcArenaObject,
} from "@/utils/types/npc/arena";

/** Arena do NPC, criada no primeiro uso. */
export function getNpcArena(npc: NPCBattleState): NpcArena {
  npc.ai ??= {};
  npc.ai.arena ??= { objects: [], beam: null, nextId: 1 };
  return npc.ai.arena;
}

/** Coloca um objeto na arena e o devolve já com `id`. */
export function addArenaObject(
  arena: NpcArena,
  object: Omit<NpcArenaObject, "id">,
): NpcArenaObject {
  const added = { ...object, id: arena.nextId };
  arena.nextId += 1;
  arena.objects = [...arena.objects, added];
  return added;
}

export function removeArenaObjects(
  arena: NpcArena,
  ...kinds: NpcArenaKind[]
): void {
  arena.objects = arena.objects.filter(({ kind }) => !kinds.includes(kind));
}

/**
 * Recalcula em que dá para pisar. Só a pedra parada conta: em movimento ela
 * passaria por dentro de quem está no caminho. A lista mantém a identidade
 * enquanto nada muda, porque a cena reage a ela.
 */
export function syncArenaSolids(arena: NpcArena): void {
  const solids = arena.objects.flatMap<BattleObstacle>((object) => {
    const { kind, x, y, width, height, targetY } = object;
    if (y !== targetY) return [];
    if (kind !== "floatingStone" && kind !== "heavyRock") return [];
    return [
      {
        x: x - width / 2,
        y: y - height,
        width,
        height,
        type: kind === "heavyRock" ? "wall" : "platform",
      },
    ];
  });
  const current = arena.solids ?? [];
  const isSame =
    current.length === solids.length &&
    current.every((solid, i) => solid.x === solids[i]?.x);
  if (!isSame) arena.solids = solids;
}
