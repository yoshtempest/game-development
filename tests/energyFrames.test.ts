import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getEnergyExtras,
  getEnergyFrames,
  hasEnergyFrames,
  hasSideEnergyFrames,
} from "@/data/sprites/energyFrames";

test("SrGuaxinim carrega com os dez quadros e extras próprios ao lado", () => {
  const frames = getEnergyFrames("srGuaxinim");
  const extras = getEnergyExtras("srGuaxinim");

  assert.equal(frames.length, 10);
  assert.ok(frames[0]?.endsWith("/energy/one.webp"));
  assert.ok(frames[9]?.endsWith("/energy/ten.webp"));
  assert.equal(extras.length, 4);
  assert.ok(extras.every((path) => path.includes("/energy/extras/")));
  assert.equal(hasEnergyFrames("srGuaxinim"), true);
  assert.equal(hasSideEnergyFrames("srGuaxinim"), true);
});

test("os outros personagens mantêm a energia em volta do corpo", () => {
  assert.equal(hasSideEnergyFrames("yra"), false);
  assert.deepEqual(getEnergyExtras("yra"), []);
});
