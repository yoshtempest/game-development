import { DUNGEON_MONSTERS } from "@/data/scene/dungeon";

/** Quantas celas o jogador já venceu em sequência, da primeira em diante. */
export function countDungeonWins(hasFlag: (flag: FlagId) => boolean): number {
  const next = DUNGEON_MONSTERS.findIndex(({ flag }) => !hasFlag(flag));
  return next === -1 ? DUNGEON_MONSTERS.length : next;
}

/** Vencidas podem ser refeitas; a próxima abre; as outras ficam trancadas. */
export function isDungeonCellOpen(index: number, wins: number): boolean {
  return index <= wins;
}
