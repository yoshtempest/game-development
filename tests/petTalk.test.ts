import assert from "node:assert/strict";
import { test } from "node:test";
import {
  PET_AFFINITY_DEFAULT_ENTRY,
  PET_AFFINITY_TALKS_PER_DAY,
} from "@/data/characters/pets/petAffinity";
import { PET_TALKS } from "@/data/dialogues/petTalks";
import { applyPetTalk, getNextPetTalk } from "@/gameRules/pets/talk";

test("toda conversa tem resposta que agrada e que irrita", () => {
  for (const { prompt, options } of PET_TALKS) {
    assert.ok(options.some(({ affinity }) => affinity === 1), prompt);
    assert.ok(options.some(({ affinity }) => affinity === -1), prompt);
    assert.equal(new Set(options.map(({ text }) => text)).size, options.length);
  }
});

test("assunto não repete antes de passar por todos, e há limite por dia", () => {
  let entry = PET_AFFINITY_DEFAULT_ENTRY;
  const seen = new Set<string>();
  for (let i = 0; i < PET_TALKS.length; i++) {
    const day = `dia ${Math.floor(i / PET_AFFINITY_TALKS_PER_DAY)}`;
    const talk = getNextPetTalk("pet_duque", entry, day);
    assert.ok(talk && !seen.has(talk.prompt));
    seen.add(talk.prompt);
    entry = applyPetTalk(entry, i % 2 ? 1 : -1, day);
    if (i === PET_AFFINITY_TALKS_PER_DAY - 1) {
      assert.equal(getNextPetTalk("pet_duque", entry, day), null);
    }
  }
});

test("afinidade da conversa anda de um em um e para nas pontas", () => {
  let entry = PET_AFFINITY_DEFAULT_ENTRY;
  entry = applyPetTalk(entry, 1, "a");
  assert.equal(entry.value, 1);
  for (let i = 0; i < 9; i++) entry = applyPetTalk(entry, -1, "a");
  assert.equal(entry.value, -5);
});
