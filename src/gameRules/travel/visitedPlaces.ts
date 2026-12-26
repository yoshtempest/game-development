import { NEW_PLACES } from "@/data/scene/newPlaces";
import {
  LEGACY_REGION_ROUTES,
  TRAVEL_PLACES,
  type TravelPlace,
} from "@/data/scene/travelPlaces";
import { RICK_WORLD_ROUTE } from "@/data/scene/toxicWorld";
import { isBattleRoute } from "@/gameRules/home/resumeRoute";

/** Lugar → última rota dele em que o jogador esteve. */
export type VisitedPlaces = Record<string, string>;

export function findTravelPlace(route: string): TravelPlace | undefined {
  if (isBattleRoute(route)) return undefined;
  const isNewPlace = NEW_PLACES.some(({ path }) => path === route);
  const path = route.toLowerCase();
  return TRAVEL_PLACES.find(({ id, routes }) =>
    isNewPlace
      ? id === route
      : routes.some((own) => {
          const normalized = own.toLowerCase();
          return path === normalized || path.startsWith(`${normalized}/`);
        }),
  );
}

/**
 * Guarda a variante mais nova do lugar: voltar para uma antiga reabriria uma
 * cena que a história já passou. Devolve o mesmo objeto se nada mudou.
 */
export function recordVisit(
  visited: VisitedPlaces,
  route: string,
): VisitedPlaces {
  const place = findTravelPlace(route);
  if (!place || visited[place.id] === route) return visited;
  return { ...visited, [place.id]: route };
}

export function seedVisitedPlaces(regions: readonly string[]): VisitedPlaces {
  return regions.reduce<VisitedPlaces>((visited, region) => {
    const route = LEGACY_REGION_ROUTES[region];
    return route ? recordVisit(visited, route) : visited;
  }, {});
}

/** Destinos na ordem do mapa, sem o lugar em que o jogador já está. */
export function getDestinations(visited: VisitedPlaces, currentRoute: string) {
  const current = findTravelPlace(currentRoute)?.id;
  return TRAVEL_PLACES.flatMap(({ id, name }) => {
    const route = visited[id];
    return route && id !== current ? [{ id, name, route }] : [];
  });
}

/** A Cidadela e tudo que fica dentro dela. */
export function isInsideCitadel(route: string): boolean {
  let path: string | undefined = route;
  while (path) {
    if (path === RICK_WORLD_ROUTE) return true;
    path = NEW_PLACES.find((place) => place.path === path)?.parent;
  }
  return false;
}
