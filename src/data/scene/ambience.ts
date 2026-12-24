/** Locais a céu aberto: só neles a hora do dia muda a cor do cenário. */
const OUTDOOR_ROUTE_PREFIXES: readonly string[] = [
  "/jomasioentrance",
  "/footballcourt",
];

export type DayPhase = "dawn" | "day" | "dusk" | "night";

export function isOutdoorRoute(pathname: string): boolean {
  const path = pathname.toLowerCase();
  return OUTDOOR_ROUTE_PREFIXES.some((prefix) => path.startsWith(prefix));
}

/** Fase do dia pelo relógio do jogador. */
export function getDayPhase(date: Date): DayPhase {
  const hour = date.getHours();
  if (hour >= 5 && hour < 7) return "dawn";
  if (hour >= 7 && hour < 17) return "day";
  if (hour >= 17 && hour < 19) return "dusk";
  return "night";
}
