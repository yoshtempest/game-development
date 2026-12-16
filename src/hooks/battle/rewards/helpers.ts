/** Executa um roll N vezes e achata o resultado. */
export function rollMultiple<T>(rollFn: () => T, rolls: number): T[] {
  const results: T[] = [];
  for (let i = 0; i < rolls; i++) {
    results.push(rollFn());
  }
  return results;
}

/** Soma quantidade em um drop de item já existente (mesmo id) ou adiciona novo. */
export function mergeItemDrop(
  itemDrops: ItemDropInfo[],
  drop: ItemDropInfo,
): void {
  const existing = itemDrops.find((d) => d.id === drop.id);
  if (existing) {
    existing.qty += drop.qty;
  } else {
    itemDrops.push({ ...drop });
  }
}
