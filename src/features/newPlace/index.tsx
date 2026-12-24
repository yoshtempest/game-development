import { useMemo, useState } from "react";
import { useLocation } from "react-router";

import { useFlags } from "@/contexts/FlagContext";

import { SceneBase } from "@/components/Game/Scenes/Base";
import { NewPlaceWorld } from "@/components/Game/Scenes/NewPlace";
import placeStyles from "@/components/Game/Scenes/NewPlace/styles.module.css";

import { createNewPlaceScene } from "@/scenes/newPlace";
import {
  FOOTBALLCOURT_ROUTES,
  JOMASIO_ENTRANCE_ROUTES,
} from "@/scenes/shared/routes";
import { getNewPlace, type NewPlace } from "@/data/scene/newPlaces";

type Props = {
  place: NewPlace;
};

export function NewPlaceScene({ place }: Props) {
  const location = useLocation();
  const { hasFlag } = useFlags();
  const [popup, setPopup] = useState<string | null>(null);

  // Quem veio de dentro (loja → Bocaina) voltaria para dentro ao sair: só vale
  // a origem que não é outro lugar novo. Aberto direto pela URL, cai na
  // história, e a entrada da escola sai do mapa depois do capítulo 1.
  const from = (location.state as { from?: string } | null)?.from;
  const exitRoute =
    place.parent ??
    (from && !getNewPlace(from)
      ? from
      : hasFlag("chapterOne")
        ? FOOTBALLCOURT_ROUTES.ONE
        : JOMASIO_ENTRANCE_ROUTES.ONE);

  const scene = useMemo(
    () => createNewPlaceScene(place, exitRoute),
    [place, exitRoute],
  );

  return (
    <SceneBase
      scene={scene}
      className={place.background ? undefined : placeStyles.blank}
      background={place.background}
      popup={popup}
      setPopup={setPopup}
      renderWorld={(tileSize) => (
        <NewPlaceWorld place={place} tileSize={tileSize} />
      )}
    />
  );
}
