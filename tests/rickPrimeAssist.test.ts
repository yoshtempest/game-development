import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canRickPrimeAssist,
  getRickPrimeTaunt,
} from "@/gameRules/battle/rickPrimeAssist";

test("Rick Prime ajuda contra vilões do conselho, exceto quando o jogador usa Babidi (#930)", () => {
  assert.equal(canRickPrimeAssist("ouroboros", "marshadow"), true);
  assert.equal(canRickPrimeAssist("evilMorty", "natsuki"), true);
  assert.equal(canRickPrimeAssist("ouroboros", "babidi"), false);
  assert.equal(canRickPrimeAssist("evilMorty", "babidi"), false);
  assert.equal(canRickPrimeAssist("hungryDeath", "marshadow"), false);
});

test("Rick Prime tem frases diferentes para zoar cada vilão do conselho (#930)", () => {
  const a = getRickPrimeTaunt("ouroboros");
  const b = getRickPrimeTaunt("evilMorty");
  const c = getRickPrimeTaunt("mahoraga");
  assert.ok(a && b && c);
  assert.notEqual(a, b);
  assert.notEqual(b, c);
  assert.notEqual(a, c);
});
