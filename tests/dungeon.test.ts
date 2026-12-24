import assert from "node:assert/strict";
import { test } from "node:test";
import { BATTLE_CONFIGS, ROUTE_TO_BATTLE_KEY } from "@/data/battle/config";
import { DUNGEON_MONSTERS, getDungeonBattleRoute } from "@/data/scene/dungeon";
import {
  countDungeonWins,
  isDungeonCellOpen,
} from "@/gameRules/dungeon/dungeonProgress";

test("masmorra abre uma cela por vitória, em ordem", () => {
  const flags = new Set<FlagId>();
  const has = (flag: FlagId) => flags.has(flag);
  DUNGEON_MONSTERS.forEach(({ flag }, index) => {
    const wins = countDungeonWins(has);
    assert.equal(wins, index);
    assert.ok(isDungeonCellOpen(index, wins));
    assert.ok(!isDungeonCellOpen(index + 1, wins));
    flags.add(flag);
  });
  assert.equal(countDungeonWins(has), DUNGEON_MONSTERS.length);
});

test("cada monstro da masmorra tem batalha e é mais forte que o anterior", () => {
  DUNGEON_MONSTERS.forEach(({ npcType, level }, index) => {
    const key = ROUTE_TO_BATTLE_KEY[getDungeonBattleRoute(npcType)];
    assert.equal(key && BATTLE_CONFIGS[key]?.npcType, npcType);
    const previous = DUNGEON_MONSTERS[index - 1];
    assert.ok(!previous || level > previous.level);
  });
});
