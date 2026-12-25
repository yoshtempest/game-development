import { sceneBackgrounds } from "@/data/scene/background";
import {
  BARRAGEM_ROUTES,
  BOCAINA_ROUTE,
  PORTAL_ROOM_ROUTES,
  PROFESSOR_ROOM_ROUTES,
} from "@/scenes/shared/routes";

/**
 * Lugar pedido numa issue que ainda não tem mapa próprio. Vira uma página
 * branca e sem paredes, só para a URL existir até a arte chegar.
 *
 * Quando o cenário ficar pronto basta preencher `background`; quando ganhar
 * paredes, NPCs ou missões, o lugar sai daqui e vira uma cena completa em
 * `scenes/<local>/`.
 */
export type NewPlace = {
  path: string;
  name: string;
  /** Issues que pedem o lugar. */
  issues: readonly number[];
  /** Lugar de onde se chega aqui. Sem ele, a saída volta para a história. */
  parent?: string;
  /** Cena pronta de onde se chega aqui; é para lá que a saída volta. */
  entrance?: string;
  /** Não se entra andando: outra coisa no lugar de fora leva até aqui. */
  hasNoDoor?: boolean;
  background?: string;
};

export const NEW_PLACES: readonly NewPlace[] = [
  // ── Escola ──
  {
    path: PROFESSOR_ROOM_ROUTES.ONE,
    name: "Sala dos Professores",
    issues: [417],
    background: sceneBackgrounds.ProfessorsRoom,
  },

  // ── Bocaina ──
  {
    path: BOCAINA_ROUTE,
    name: "Bocaina",
    issues: [445, 55, 760],
    entrance: BARRAGEM_ROUTES.ONE,
  },
  { path: "/bocaina/loja", name: "Loja", issues: [144], parent: "/bocaina" },
  {
    path: "/bocaina/skins",
    name: "Loja de Skins",
    issues: [82],
    parent: "/bocaina",
  },
  {
    path: "/bocaina/pescador",
    name: "Loja do Jax",
    issues: [138],
    parent: "/bocaina",
  },
  { path: "/bocaina/dojo", name: "Dojô", issues: [83], parent: "/bocaina" },
  {
    path: "/bocaina/masmorra",
    name: "Masmorra",
    issues: [83],
    parent: "/bocaina/dojo",
  },
  {
    path: "/bocaina/almanax",
    name: "Almanax",
    issues: [79],
    parent: "/bocaina",
  },
  {
    path: "/bocaina/casa-do-baal",
    name: "Casa do Baal",
    issues: [73, 68],
    parent: "/bocaina",
  },
  { path: "/bocaina/casa", name: "Sua Casa", issues: [90], parent: "/bocaina" },
  {
    path: "/bocaina/casa-do-denis",
    name: "Casa do Denis",
    issues: [300],
    parent: "/bocaina",
  },
  {
    path: "/bocaina/prefeitura",
    name: "Prefeitura",
    issues: [309],
    parent: "/bocaina",
  },
  {
    path: "/bocaina/porao",
    name: "Porão da Prefeitura",
    issues: [309],
    parent: "/bocaina/prefeitura",
  },
  {
    path: "/bocaina/reator",
    name: "Reator",
    issues: [168],
    parent: "/bocaina",
  },

  // ── Outras regiões ──
  { path: "/lagoa-do-canto", name: "Lagoa do Canto", issues: [502] },
  { path: "/grovila", name: "Grovila", issues: [470] },
  {
    path: "/grovila/bunker",
    name: "Bunker do Kim-Jon-Panda",
    issues: [470],
    parent: "/grovila",
  },
  {
    path: "/shibuya",
    name: "Shibuya",
    issues: [443, 444],
    parent: BOCAINA_ROUTE,
  },
  { path: "/casa-do-hawk", name: "Casa na Mãe do Hawk", issues: [452] },
  { path: "/tanque-dos-cravos", name: "Tanque dos Cravos", issues: [758] },

  // ── Mundos ──
  // Atrás dos portais do Doofus Rick (`data/scene/portalWorlds.ts`).
  {
    path: "/mundo/jibaro",
    name: "Jibaro",
    issues: [221, 327],
    entrance: PORTAL_ROOM_ROUTES.ONE,
  },
  {
    path: "/mundo/dracula",
    name: "Dracula",
    issues: [445],
    entrance: PORTAL_ROOM_ROUTES.ONE,
  },
  {
    path: "/mundo/jujutsu",
    name: "Jujutsu",
    issues: [221],
    entrance: PORTAL_ROOM_ROUTES.ONE,
  },
  {
    path: "/mundo/nanatsu",
    name: "Nanatsu no Taizai",
    issues: [221],
    entrance: PORTAL_ROOM_ROUTES.ONE,
  },
  {
    path: "/mundo/harry-potter",
    name: "Harry Potter",
    issues: [445],
    entrance: PORTAL_ROOM_ROUTES.ONE,
  },
  {
    path: "/mundo/dragon",
    name: "Draconicum Domain",
    issues: [221, 260],
    entrance: PORTAL_ROOM_ROUTES.ONE,
  },
  {
    path: "/mundo/jojo",
    name: "Jojo",
    issues: [221],
    entrance: PORTAL_ROOM_ROUTES.ONE,
  },
  {
    path: "/mundo/bleach",
    name: "Bleach",
    issues: [221, 224],
    entrance: PORTAL_ROOM_ROUTES.ONE,
  },
  {
    path: "/mundo/dragon-ball",
    name: "Dragon Ball",
    issues: [221],
    entrance: PORTAL_ROOM_ROUTES.ONE,
  },
  {
    path: "/mundo/fate",
    name: "Fate",
    issues: [221, 226],
    entrance: PORTAL_ROOM_ROUTES.ONE,
  },
  {
    path: "/mundo/sobrenatural",
    name: "Supernatural",
    issues: [221],
    entrance: PORTAL_ROOM_ROUTES.ONE,
  },
  {
    path: "/mundo/transcendente",
    name: "Plano transcendente",
    issues: [445],
    entrance: PORTAL_ROOM_ROUTES.ONE,
  },
  {
    path: "/mundo/rick-and-morty",
    name: "Cidadela",
    issues: [221, 222, 457],
    entrance: PORTAL_ROOM_ROUTES.ONE,
  },

  // ── Dentro da Cidadela ──
  {
    path: "/mundo/capsulas",
    name: "Corredor das Cápsulas",
    issues: [457],
    parent: "/mundo/rick-and-morty",
  },
  {
    path: "/mundo/gabinete-do-evil-morty",
    name: "Gabinete da Cidadela",
    issues: [222],
    parent: "/mundo/rick-and-morty",
  },
  {
    path: "/mundo/janela-do-tempo",
    name: "Janela do Tempo",
    issues: [222],
    parent: "/mundo/rick-and-morty",
  },
  {
    path: "/mundo/mente-do-gato",
    name: "Mente do Gato",
    issues: [222],
    parent: "/mundo/rick-and-morty",
    hasNoDoor: true,
  },
  {
    path: "/mundo/toxico",
    name: "Pântano Tóxico",
    issues: [457],
    parent: "/mundo/capsulas",
    hasNoDoor: true,
  },
];

export function getNewPlace(path: string): NewPlace | undefined {
  return NEW_PLACES.find((place) => place.path === path);
}
