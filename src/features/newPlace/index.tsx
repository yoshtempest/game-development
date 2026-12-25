import type { ComponentType } from "react";

import { NewPlaceScene } from "./NewPlaceScene";
import { FisherShopPlace } from "./places/FisherShop";
import { GeneralShopPlace } from "./places/GeneralShop";
import { AlmanaxPlace } from "./places/Almanax";
import { BaalHousePlace } from "./places/BaalHouse";
import { BocainaPlace } from "./places/Bocaina";
import { DojoPlace } from "./places/Dojo";
import { DungeonPlace } from "./places/Dungeon";
import { ProfessorRoomPlace } from "./places/ProfessorRoom";
import { PROFESSOR_ROOM_ROUTES } from "@/scenes/shared/routes";
import { ShibuyaPlace } from "./places/Shibuya";
import { CapsuleHallPlace } from "./places/CapsuleHall";
import { RickWorldPlace } from "./places/RickWorld";
import { ToxicWorldPlace } from "./places/ToxicWorld";
import { EvilMortyOfficePlace } from "./places/EvilMortyOffice";
import { CatMindPlace } from "./places/CatMind";
import { TimeWindowPlace } from "./places/TimeWindow";
import { WorldPlace } from "./places/World";
import {
  CAT_MIND_ROUTE,
  EVIL_MORTY_OFFICE_ROUTE,
  TIME_WINDOW_ROUTE,
} from "@/data/scene/citadel";
import { PORTAL_WORLDS } from "@/data/scene/portalWorlds";
import {
  CAPSULE_HALL_ROUTE,
  RICK_WORLD_ROUTE,
  TOXIC_WORLD_ROUTE,
} from "@/data/scene/toxicWorld";
import type { NewPlace } from "@/data/scene/newPlaces";

type Props = {
  place: NewPlace;
};

/** Lugares que já têm o que fazer. Fora daqui, só o nome e a saída. */
const PLACE_CONTENT: Partial<Record<string, ComponentType<Props>>> = {
  [PROFESSOR_ROOM_ROUTES.ONE]: ProfessorRoomPlace,
  "/shibuya": ShibuyaPlace,
  [RICK_WORLD_ROUTE]: RickWorldPlace,
  [CAPSULE_HALL_ROUTE]: CapsuleHallPlace,
  [TOXIC_WORLD_ROUTE]: ToxicWorldPlace,
  [EVIL_MORTY_OFFICE_ROUTE]: EvilMortyOfficePlace,
  [TIME_WINDOW_ROUTE]: TimeWindowPlace,
  [CAT_MIND_ROUTE]: CatMindPlace,
  "/bocaina/masmorra": DungeonPlace,
  "/bocaina/dojo": DojoPlace,
  "/bocaina": BocainaPlace,
  "/bocaina/casa-do-baal": BaalHousePlace,
  "/bocaina/almanax": AlmanaxPlace,
  "/bocaina/loja": GeneralShopPlace,
  "/bocaina/pescador": FisherShopPlace,
};

export function NewPlaceFeature({ place }: Props) {
  const world = PORTAL_WORLDS.find(({ path }) => path === place.path);
  // A Cidadela tem conteúdo próprio; os outros mundos dividem o mesmo.
  if (world && world.id !== "rickAndMorty") {
    return <WorldPlace place={place} worldId={world.id} />;
  }
  const Content = PLACE_CONTENT[place.path] ?? NewPlaceScene;
  return <Content place={place} />;
}
