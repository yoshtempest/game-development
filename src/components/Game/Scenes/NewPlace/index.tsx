import { ExitCircle } from "@/components/Game/Scenes/ExitCircle";
import { NEW_PLACE_EXIT, getNewPlaceDoors } from "@/scenes/newPlace";
import type { NewPlace } from "@/data/scene/newPlaces";
import styles from "./styles.module.css";

type Props = {
  place: NewPlace;
  tileSize: number;
};

/** Nome do lugar, saída e passagens: tudo o que existe até a arte chegar. */
export function NewPlaceWorld({ place, tileSize }: Props) {
  return (
    <>
      {!place.background && (
        <span className={styles.title} style={{ left: 8.5 * tileSize, top: 5.2 * tileSize }}>
          {place.name}
        </span>
      )}
      <ExitCircle {...NEW_PLACE_EXIT} tileSize={tileSize} label="Sair" />
      {getNewPlaceDoors(place.path).map((door) => (
        <ExitCircle
          key={door.place.path}
          x={door.x}
          y={door.y}
          tileSize={tileSize}
          label={door.place.name}
        />
      ))}
    </>
  );
}
