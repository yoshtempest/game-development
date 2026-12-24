import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { getActiveAbility } from "@/data/characters/abilities";
import { CHARACTERS } from "@/data/characters/list";
import { MIRROR_MOVES } from "@/data/npc/mirrorMoves";
import { spriteMap } from "@/data/battle/projectileSprites";
import { getMirrorSprite } from "@/utils/npc/mirrorSprite";

const fileOf = (url: string) => `public${url.replace(/\/+/g, "/")}`;

test("o Eu só usa habilidades que o personagem copiado tem", () => {
  for (const character of CHARACTERS) {
    assert.ok(MIRROR_MOVES[character].length > 0, character);
    for (const move of MIRROR_MOVES[character]) {
      assert.ok(
        getActiveAbility(character, move.abilityId),
        `${character}: ${move.abilityId}`,
      );
      if (move.kind !== "shots") continue;
      for (const sprite of move.sprites) {
        const src = spriteMap[sprite];
        assert.ok(src && existsSync(fileOf(src)), sprite);
      }
    }
  }
});

test("todo personagem tem a arte das poses do Eu", () => {
  const missing = CHARACTERS.flatMap((character) =>
    (["idle", "walk", "attack"] as const)
      .map((state) => fileOf(getMirrorSprite(character, state)))
      .filter((file) => !existsSync(file)),
  );
  assert.deepEqual(missing, []);
});
