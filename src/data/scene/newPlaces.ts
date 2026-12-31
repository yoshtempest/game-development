import {
  BARRAGEM_ROUTES,
  BOCAINA_ROUTE,
  LIBRARY_ROUTES,
  PORTAL_ROOM_ROUTES,
} from "@/scenes/shared/routes";
import { backgroundAudioPath } from "@/utils/paths";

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
  /** Trilha de fundo própria do lugar. Ausente = `MUSICS.default`. */
  audioSrc?: string;
};

export const NEW_PLACES: readonly NewPlace[] = [
  // ── Bocaina ──
  {
    path: BOCAINA_ROUTE,
    name: "Bocaina",
    issues: [445, 55, 760],
    entrance: BARRAGEM_ROUTES.ONE,
    audioSrc: backgroundAudioPath("explore/StardewPelicanTown.m4a"),
  },
  {
    path: "/bocaina/loja",
    name: "Loja",
    issues: [144],
    parent: "/bocaina",
    audioSrc: backgroundAudioPath("explore/WiiShopChannel.m4a"),
  },
  {
    path: "/bocaina/skins",
    name: "Loja de Skins",
    issues: [82],
    parent: "/bocaina",
    audioSrc: backgroundAudioPath("explore/UndertaleShop.m4a"),
  },
  {
    path: "/bocaina/pescador",
    name: "Loja do Jax",
    issues: [138],
    parent: "/bocaina",
    audioSrc: backgroundAudioPath("explore/ZeldaShop.m4a"),
  },
  {
    path: "/bocaina/dojo",
    name: "Dojô",
    issues: [83],
    parent: "/bocaina",
    audioSrc: backgroundAudioPath("battle/SuperMarioStrikers.mp3"),
  },
  {
    path: "/bocaina/masmorra",
    name: "Masmorra",
    issues: [83],
    parent: "/bocaina/dojo",
    audioSrc: backgroundAudioPath("worlds/CastlevaniaVampireKiller.mp3"),
  },
  {
    path: "/bocaina/almanax",
    name: "Almanax",
    issues: [79],
    parent: "/bocaina",
    audioSrc: backgroundAudioPath("NoEnemies.mp3"),
  },
  {
    path: "/bocaina/casa-do-baal",
    name: "Casa do Baal",
    issues: [73, 68],
    parent: "/bocaina",
    audioSrc: backgroundAudioPath("Hell.mp3"),
  },
  {
    path: "/bocaina/casa",
    name: "Sua Casa",
    issues: [90],
    parent: "/bocaina",
    audioSrc: backgroundAudioPath("NoEnemies.mp3"),
  },
  {
    path: "/bocaina/casa-do-denis",
    name: "Casa do Denis",
    issues: [300],
    parent: "/bocaina",
    audioSrc: backgroundAudioPath("NoEnemies.mp3"),
  },
  {
    path: "/bocaina/prefeitura",
    name: "Prefeitura",
    issues: [309],
    parent: "/bocaina",
    audioSrc: backgroundAudioPath("explore/Persona5BeneathTheMask.m4a"),
  },
  {
    path: "/bocaina/porao",
    name: "Porão da Prefeitura",
    issues: [309],
    parent: "/bocaina/prefeitura",
    audioSrc: backgroundAudioPath("worlds/JojoKiraTheme.m4a"),
  },
  {
    path: "/bocaina/reator",
    name: "Reator",
    issues: [168],
    parent: "/bocaina",
    audioSrc: backgroundAudioPath("battle/abyssEkko.mp3"),
  },

  // ── Outras regiões ──
  {
    path: "/lagoa-do-canto",
    name: "Lagoa do Canto",
    issues: [502],
    audioSrc: backgroundAudioPath("explore/ZoraDomain.m4a"),
  },
  {
    path: "/grovila",
    name: "Grovila",
    issues: [470],
    audioSrc: backgroundAudioPath("battle/GtaSanAndreasTheme.m4a"),
  },
  {
    path: "/grovila/bunker",
    name: "Bunker do Kim-Jon-Panda",
    issues: [470],
    parent: "/grovila",
    audioSrc: backgroundAudioPath("battle/GtaSanAndreasTheme.m4a"),
  },
  {
    path: "/shibuya",
    name: "Shibuya",
    issues: [443, 444],
    parent: BOCAINA_ROUTE,
    audioSrc: backgroundAudioPath("worlds/JjkSpecialz.webm"),
  },
  {
    path: "/casa-do-hawk",
    name: "Casa na Mãe do Hawk",
    issues: [452],
    audioSrc: backgroundAudioPath("worlds/NanatsuPerfectTime.mp3"),
  },
  {
    path: "/tanque-dos-cravos",
    name: "Tanque dos Cravos",
    issues: [758],
    audioSrc: backgroundAudioPath("worlds/SkyrimDragonborn.mp3"),
  },
  {
    path: "/laboratorio-secreto",
    name: "Laboratório Secreto",
    issues: [928],
    entrance: LIBRARY_ROUTES.THREE,
    audioSrc: backgroundAudioPath("explore/Persona5BeneathTheMask.m4a"),
  },

  // ── Mundos ──
  // Atrás dos portais do Doofus Rick (`data/scene/portalWorlds.ts`).
  {
    path: "/mundo/jibaro",
    name: "Jibaro",
    issues: [221, 327],
    entrance: PORTAL_ROOM_ROUTES.ONE,
    audioSrc: backgroundAudioPath("battle/kyrie-death-note.mp3"),
  },
  {
    path: "/mundo/dracula",
    name: "Dracula",
    issues: [445],
    entrance: PORTAL_ROOM_ROUTES.ONE,
    audioSrc: backgroundAudioPath("worlds/CastlevaniaDraculaCastle.m4a"),
  },
  {
    path: "/mundo/jujutsu",
    name: "Jujutsu",
    issues: [221],
    entrance: PORTAL_ROOM_ROUTES.ONE,
    audioSrc: backgroundAudioPath("worlds/JjkDelirious.webm"),
  },
  {
    path: "/mundo/nanatsu",
    name: "Nanatsu no Taizai",
    issues: [221],
    entrance: PORTAL_ROOM_ROUTES.ONE,
    audioSrc: backgroundAudioPath("worlds/NanatsuPerfectTime.mp3"),
  },
  {
    path: "/mundo/harry-potter",
    name: "Harry Potter",
    issues: [445],
    entrance: PORTAL_ROOM_ROUTES.ONE,
    audioSrc: backgroundAudioPath("worlds/HarryPotterHedwigsTheme.webm"),
  },
  {
    path: "/mundo/dragon",
    name: "Draconicum Domain",
    issues: [221, 260],
    entrance: PORTAL_ROOM_ROUTES.ONE,
    audioSrc: backgroundAudioPath("worlds/SkyrimDragonborn.mp3"),
  },
  {
    path: "/mundo/jojo",
    name: "Jojo",
    issues: [221],
    entrance: PORTAL_ROOM_ROUTES.ONE,
    audioSrc: backgroundAudioPath("worlds/JojoPillarMen.m4a"),
  },
  {
    path: "/mundo/bleach",
    name: "Bleach",
    issues: [221, 224],
    entrance: PORTAL_ROOM_ROUTES.ONE,
    audioSrc: backgroundAudioPath("battle/phase2/BleachTreachery.mp3"),
  },
  {
    path: "/mundo/dragon-ball",
    name: "Dragon Ball",
    issues: [221],
    entrance: PORTAL_ROOM_ROUTES.ONE,
    audioSrc: backgroundAudioPath("worlds/DbzSsj3Theme.mp3"),
  },
  {
    path: "/mundo/fate",
    name: "Fate",
    issues: [221, 226],
    entrance: PORTAL_ROOM_ROUTES.ONE,
    audioSrc: backgroundAudioPath("worlds/FateEmiyaTheme.m4a"),
  },
  {
    path: "/mundo/sobrenatural",
    name: "Supernatural",
    issues: [221],
    entrance: PORTAL_ROOM_ROUTES.ONE,
    audioSrc: backgroundAudioPath("worlds/SupernaturalWaywardSon.m4a"),
  },
  {
    path: "/mundo/transcendente",
    name: "Plano transcendente",
    issues: [445],
    entrance: PORTAL_ROOM_ROUTES.ONE,
    audioSrc: backgroundAudioPath("battle/LifeForce.mp3"),
  },
  {
    path: "/mundo/rick-and-morty",
    name: "Cidadela",
    issues: [221, 222, 457],
    entrance: PORTAL_ROOM_ROUTES.ONE,
    audioSrc: backgroundAudioPath("battle/EvilMortyEpic.m4a"),
  },

  // ── Dentro da Cidadela ──
  {
    path: "/mundo/capsulas",
    name: "Corredor das Cápsulas",
    issues: [457],
    parent: "/mundo/rick-and-morty",
    audioSrc: backgroundAudioPath("battle/abyssEkko.mp3"),
  },
  {
    path: "/mundo/gabinete-do-evil-morty",
    name: "Gabinete da Cidadela",
    issues: [222],
    parent: "/mundo/rick-and-morty",
    audioSrc: backgroundAudioPath("battle/EvilMortyEpic.m4a"),
  },
  {
    path: "/mundo/janela-do-tempo",
    name: "Janela do Tempo",
    issues: [222],
    parent: "/mundo/rick-and-morty",
    audioSrc: backgroundAudioPath("battle/abyssEkko.mp3"),
  },
  {
    path: "/mundo/mente-do-gato",
    name: "Mente do Gato",
    issues: [222],
    parent: "/mundo/rick-and-morty",
    hasNoDoor: true,
    audioSrc: backgroundAudioPath("battle/abyssEkko.mp3"),
  },
  {
    path: "/mundo/toxico",
    name: "Pântano Tóxico",
    issues: [457],
    parent: "/mundo/capsulas",
    hasNoDoor: true,
    audioSrc: backgroundAudioPath("battle/abyssEkko.mp3"),
  },
];

export function getNewPlace(path: string): NewPlace | undefined {
  return NEW_PLACES.find((place) => place.path === path);
}
