import { SCENE_MAP } from "@/data/scene/map";
import { CAT_MIND_ROUTE } from "@/data/scene/citadel";
import { NEW_PLACES } from "@/data/scene/newPlaces";

export type TravelPlace = {
  /** Identidade do lugar no save. */
  id: string;
  name: string;
  /** Rotas do lugar; as da escola têm variantes conforme a história. */
  routes: readonly string[];
};

/**
 * Lugares aonde a Portal Gun leva. A entrada do colégio fica de fora: ela sai
 * do mapa depois do capítulo 1, e a porta dela recomeça o capítulo.
 */
export const TRAVEL_PLACES: readonly TravelPlace[] = [
  // Antes da Biblioteca, que cobre todo o resto de `/library`.
  {
    id: "/library/secret-passage",
    name: "Passagem Secreta",
    routes: ["/library/secret-passage"],
  },
  ...SCENE_MAP.flat().flatMap((cell) =>
    cell?.routes[0]
      ? [{ id: cell.routes[0], name: cell.label, routes: cell.routes }]
      : [],
  ),
  { id: "/barragem", name: "Barragem", routes: ["/barragem"] },
  { id: "/portalroom", name: "Sala dos Portais", routes: ["/portalroom"] },
  // A mente do gato só abre pela conversa com ele.
  ...NEW_PLACES.filter(({ path }) => path !== CAT_MIND_ROUTE).map(
    ({ path, name }) => ({ id: path, name, routes: [path] }),
  ),
];

/**
 * Save de antes da Portal Gun só guardou a região explorada. Cada uma vira a
 * cena que serve a qualquer momento da história.
 */
export const LEGACY_REGION_ROUTES: Partial<Record<string, string>> = {
  hall: "/hall/center-one",
  cantina: "/cantina/two",
  library: "/library/one",
  footballcourt: "/footballcourt/one",
  barragem: "/barragem/one",
};
