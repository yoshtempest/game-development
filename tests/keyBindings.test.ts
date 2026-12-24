import assert from "node:assert/strict";
import { test } from "node:test";

import {
  REMAPPABLE_KEYS,
  getBoundKey,
  normalizeKeyBindings,
  rebind,
  replaceBracketKeys,
  replaceLooseKeys,
  resolveKey,
} from "@/gameRules/controls/keyBindings";

test("sem mudança, toda tecla passa como veio", () => {
  for (const key of ["l", "L", "Enter", "1", "ArrowUp", "z"]) {
    assert.equal(resolveKey({}, key), key);
  }
});

test("a tecla nova aciona a ação e a antiga deixa de acionar", () => {
  const bindings = rebind({}, "l", "K");
  assert.equal(resolveKey(bindings, "k"), "l");
  assert.equal(resolveKey(bindings, "K"), "l");
  assert.equal(resolveKey(bindings, "l"), null);
  assert.equal(resolveKey(bindings, "Enter"), "Enter");
});

test("tomar a tecla de outra ação troca as duas", () => {
  let bindings = rebind({}, "l", "b");
  assert.equal(resolveKey(bindings, "b"), "l");
  assert.equal(resolveKey(bindings, "l"), "b");
  bindings = rebind(bindings, "a", "l");
  const used = REMAPPABLE_KEYS.map(({ key }) => getBoundKey(bindings, key));
  assert.equal(new Set(used).size, used.length);
});

test("número, espaço e mapa repetido são recusados", () => {
  assert.deepEqual(rebind({}, "l", "1"), {});
  assert.deepEqual(rebind({}, "l", " "), {});
  assert.deepEqual(normalizeKeyBindings({ l: "k", b: "k" }), {});
  assert.deepEqual(normalizeKeyBindings({ l: "k", z: "y" }), { l: "k" });
});

test("as dicas mostram a tecla escolhida", () => {
  const bindings = rebind({}, "l", "k");
  assert.equal(
    replaceBracketKeys(bindings, "[W/S] Quantidade · [L] Largar"),
    "[W/S] Quantidade · [K] Largar",
  );
  assert.equal(
    replaceLooseKeys(bindings, "Aperte L para falar. ESC abre o menu"),
    "Aperte K para falar. ESC abre o menu",
  );
});
