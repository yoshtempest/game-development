import { useMemo, useState } from "react";

import { usePlayer } from "@/contexts/PlayerContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";

import { NewPlaceScene } from "../NewPlaceScene";
import { BAAL_HOUSE_LEVEL, BAAL_HOUSE_ROUTE } from "@/data/scene/baalHouse";
import type { NewPlace } from "@/data/scene/newPlaces";

type Props = {
  place: NewPlace;
};

/** Praça de Bocaina: a casa do Baal só abre no nível 50 (issue #73). */
export function BocainaPlace({ place }: Props) {
  const { player } = usePlayer();
  const { progress } = useCharacterProgress();
  const [popup, setPopup] = useState<string | null>(null);
  const isBaalOpen =
    (progress[player.character]?.level ?? 1) >= BAAL_HOUSE_LEVEL;

  const lockedDoors = useMemo(
    () =>
      isBaalOpen
        ? undefined
        : {
            [BAAL_HOUSE_ROUTE]: `Trancada, e a maçaneta está quente. Volte no nível ${BAAL_HOUSE_LEVEL}.`,
          },
    [isBaalOpen],
  );

  return (
    <NewPlaceScene
      place={place}
      lockedDoors={lockedDoors}
      popup={popup}
      setPopup={setPopup}
    />
  );
}
