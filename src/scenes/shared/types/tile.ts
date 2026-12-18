/** Tipo de rota resolvida por uma porta condicional da cena. */
export type TileRouteFunction = (
  player: ExplorePosition,
  quests: Quest[],
  flags: FlagId[],
) => string | null;
