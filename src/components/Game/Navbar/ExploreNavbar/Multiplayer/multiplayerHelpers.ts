export type Tab = "friends" | "guild" | "ranking";
export type SortDir = "asc" | "desc";

export const TABS: { id: Tab; label: string }[] = [
  { id: "friends", label: "Amigos" },
  { id: "guild", label: "Guilda" },
  { id: "ranking", label: "Ranking" },
];

export function sortByLevel<T>(
  items: T[],
  getLevel: (item: T) => number,
  dir: SortDir,
): T[] {
  const copy = [...items];
  copy.sort((a, b) => {
    const diff = getLevel(a) - getLevel(b);
    return dir === "asc" ? diff : -diff;
  });
  return copy;
}
