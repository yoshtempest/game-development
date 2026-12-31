import assert from "node:assert/strict";
import { test } from "node:test";
import {
  WORLD_CHIEF_SPOT,
  WORLD_DOOFUS_SPOT,
} from "@/data/scene/worldChiefs";
import { WORLD_RESIDENT_NPCS } from "@/data/scene/worldNpcs";

test("NPCs residentes de Fate, Transcendente, Sobrenatural, Jujutsu e JoJo estão completos e sem colisão (#929, #931, #932, #934, #935)", () => {
  assert.equal(WORLD_RESIDENT_NPCS.fate?.length, 9);
  assert.equal(WORLD_RESIDENT_NPCS.transcendent?.length, 11);
  assert.equal(WORLD_RESIDENT_NPCS.supernatural?.length, 13);
  assert.equal(WORLD_RESIDENT_NPCS.jujutsu?.length, 16);
  assert.equal(WORLD_RESIDENT_NPCS.jojo?.length, 5);

  const reserved = new Set([
    `${WORLD_DOOFUS_SPOT.x},${WORLD_DOOFUS_SPOT.y}`,
    `${WORLD_CHIEF_SPOT.x},${WORLD_CHIEF_SPOT.y}`,
    "8,9",
    "8,11",
  ]);

  for (const [worldId, list] of Object.entries(WORLD_RESIDENT_NPCS)) {
    const seen = new Set(reserved);
    for (const npc of list ?? []) {
      const key = `${npc.gridX},${npc.gridY}`;
      assert.ok(
        npc.gridX >= 1 && npc.gridX <= 15 && npc.gridY >= 1 && npc.gridY <= 10,
        `${worldId}:${npc.id} fora da área segura (${key})`,
      );
      assert.equal(
        seen.has(key),
        false,
        `${worldId}:${npc.id} colide em ${key}`,
      );
      seen.add(key);
    }
  }
});
