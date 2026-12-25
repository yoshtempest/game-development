import { TOXIC_LAKE } from "@/data/scene/toxicWorld";
import { getEntityZIndex } from "@/utils/entityDepth";
import styles from "./styles.module.css";

type Props = {
  tileSize: number;
  /** Vencido o Rick Tóxico, a água limpa e dá para se purificar. */
  isClean: boolean;
};

/** Lago do pântano. */
export function ToxicLake({ tileSize, isClean }: Props) {
  const [first] = TOXIC_LAKE;
  return (
    <span
      aria-hidden
      className={`${styles.lake} ${isClean ? styles.clean : ""}`}
      style={{
        left: (first.x - 0.2) * tileSize,
        top: (first.y - 0.1) * tileSize,
        width: (TOXIC_LAKE.length + 0.4) * tileSize,
        height: tileSize * 1.2,
        zIndex: getEntityZIndex(first.y) - 1,
      }}
    />
  );
}
