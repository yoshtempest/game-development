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
