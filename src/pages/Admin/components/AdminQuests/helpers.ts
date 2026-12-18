import type { AdminQuestEntry } from "../../questCatalog";

/** Rótulos curtos da coluna de tipo; o catálogo usa textos mais longos. */
export function kindLabel(kind: AdminQuestEntry["kind"]): string {
  if (kind === "history") return "História";
  if (kind === "sidequest") return "Sidequest";
  if (kind === "daily") return "Diária";
  return "Semanal";
}
