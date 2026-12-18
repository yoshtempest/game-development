import { createLevels } from "@/utils/professions/createLevel";
import { woodEntries1 } from "./woodGroups/levels1";
import { woodEntries2 } from "./woodGroups/levels2";

/**
 * Níveis de madeira para a profissão Lenhador.
 *
 * Cada nível define a madeira "comum" (drop garantido) e a sua "forma rara"
 * (item dropável da profissão, dropado com chance). Os níveis são fixos:
 * um nível por madeira, do nv.0 (Ash Wood) ao nv.155 (Luzyl).
 *
 * A profissão Lenhador precisa estar em nv >= treeLevel para interagir.
 * A cada 5 níveis temos um item dropável da profissão (a forma rara).
 */
export type WoodLevel = {
  treeLevel: number;
  commonId: ItemId;
  rareId: ItemId;
  /** XP base fornecido ao lenhar esta árvore (antes do scaling por nível). */
  xp: number;
  /** Chance de dropar a forma rara (0-1). */
  rareChance: number;
};

/** Nome/variante rara por nível, do nv.0 ao nv.155. */
/** Tabela de níveis de madeira dividida em faixas e remontada aqui. */
export const WOOD_LEVELS: WoodLevel[] = createLevels("treeLevel", [
  ...woodEntries1,
  ...woodEntries2,
]);


/** Nível máximo de madeira existente no jogo (topo da tabela). */
export const MAX_WOOD_LEVEL =
  WOOD_LEVELS[WOOD_LEVELS.length - 1]?.treeLevel ?? 0;

export function getWoodLevelByTreeLevel(
  treeLevel: number,
): WoodLevel | undefined {
  return WOOD_LEVELS.find((w) => w.treeLevel === treeLevel);
}
