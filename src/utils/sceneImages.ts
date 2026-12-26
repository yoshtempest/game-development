import {
  cenariosPath,
  jomasioPath,
  playerAbilityPath,
  resolveAsset,
  rootAssetPath,
} from "@/utils/paths";
import { getNewPlace } from "@/data/scene/newPlaces";

type SceneInfo = {
  label: string;
  image: string;
};

const routeSceneMap: Record<string, SceneInfo> = {
  "/jomasioEntrance": {
    label: "Entrada do Jomásio",
    image: jomasioPath("/jomasioEntrance.webp"),
  },
  "/barragem": {
    label: "Barragem",
    image: rootAssetPath("mainGame.webp"),
  },
  "/portalroom": {
    label: "Sala dos Portais",
    image: playerAbilityPath("babidi", "portals", "defaultPortal.webp"),
  },
  "/tutorial": {
    label: "Tutorial",
    image: jomasioPath("/tutorial.webp"),
  },
  "/combatTutorial": {
    label: "Tutorial de Combate",
    image: jomasioPath("/tutorial.webp"),
  },
  "/hall": {
    label: "Hall Jomasio",
    image: jomasioPath("/hall/center.webp"),
  },
  "/cantina": {
    label: "Cantina",
    image: jomasioPath("/cantina.webp"),
  },
  "/library": {
    label: "Biblioteca",
    image: jomasioPath("/library/default.webp"),
  },
  "/home": { label: "Tela Inicial", image: rootAssetPath("logo.webp") },
  "/battle": { label: "Batalha", image: rootAssetPath("mainGame.webp") },
  "/technoblade": {
    label: "Sala Technoblade",
    image: cenariosPath("technoblade.webp"),
  },
  "/director": {
    label: "Sala do Diretor",
    image: jomasioPath("/director.webp"),
  },
  "/hell": {
    label: "Sala do Inferno",
    image: jomasioPath("/hellRoom.webp"),
  },
  "/pcsRoom": {
    label: "Sala dos PCS",
    image: jomasioPath("/pcsRoom.webp"),
  },
  "/footballCourt": {
    label: "Quadra",
    image: jomasioPath("/footballCourt.webp"),
  },
  "/brodiClass": {
    label: "Sala Brodi",
    image: jomasioPath("/brodiClass.webp"),
  },
  "/pandemony": {
    label: "Pandemônio",
    image: jomasioPath("/pandemonyRoom.webp"),
  },
  "/cafeteria": {
    label: "Cafeteria",
    image: jomasioPath("/cafeteria.webp"),
  },
  "/professorRoom": {
    label: "Sala dos Professores",
    image: jomasioPath("/professorsRoom.svg"),
  },
  "/professorsRoom": {
    label: "Sala dos Professores",
    image: jomasioPath("/professorsRoom.svg"),
  },
  "/timButscher": {
    label: "Tim Butscher",
    image: jomasioPath("/timButscher.webp"),
  },
};

export function getSceneInfo(route: string): SceneInfo {
  const base = "/" + (route.split("/")[1] ?? "");
  const match = routeSceneMap[route] ?? routeSceneMap[base];
  if (match) return match;

  const place = getNewPlace(route);
  if (place) {
    return {
      label: place.name,
      image: place.background ?? rootAssetPath("logo.webp"),
    };
  }

  return { label: route, image: rootAssetPath("logo.webp") };
}

export function getSceneImage(route: string): string {
  return resolveAsset(getSceneInfo(route).image);
}

export function getSceneLabel(route: string): string {
  return getSceneInfo(route).label;
}
