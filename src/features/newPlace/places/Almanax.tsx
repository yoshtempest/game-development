import { useMemo } from "react";

import { AlmanaxCalendar } from "@/components/Game/Scenes/NewPlace/Almanax";
import { useAlmanax } from "@/hooks/scene/newPlace/useAlmanax";

import { NewPlaceScene } from "../NewPlaceScene";
import type { NewPlace } from "@/data/scene/newPlaces";

type Props = {
  place: NewPlace;
};

const CALENDAR = { x: 8, y: 7 } as const;
const SOLIDS = [
  { x: 7, y: 7 },
  { x: 8, y: 7 },
  { x: 9, y: 7 },
];

/** Almanax de Bocaina: uma página por dia, 10% da barra de XP (issue #79). */
export function AlmanaxPlace({ place }: Props) {
  const { message, setMessage, read } = useAlmanax();

  const interactions = useMemo(
    () => Object.fromEntries(SOLIDS.map(({ x, y }) => [`${x},${y}`, read])),
    [read],
  );

  return (
    <NewPlaceScene
      place={place}
      solids={SOLIDS}
      interactions={interactions}
      popup={message}
      setPopup={setMessage}
      renderWorld={(tileSize) => (
        <AlmanaxCalendar {...CALENDAR} tileSize={tileSize} />
      )}
    />
  );
}
