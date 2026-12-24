import { CAPSULES, CLOGGED_CAPSULE } from "@/data/scene/toxicWorld";
import { getEntityZIndex } from "@/utils/entityDepth";
import styles from "./styles.module.css";

type Props = {
  /** Depois da missão nenhuma brilha: o cano voltou a correr. */
  isClogged: boolean;
  tileSize: number;
};

/** Corredor cheio de cápsulas; a entupida transborda de verde (issue #457). */
export function CapsuleHall({ isClogged, tileSize }: Props) {
  return CAPSULES.map(({ x, y }) => {
    const isTarget =
      isClogged && x === CLOGGED_CAPSULE.x && y === CLOGGED_CAPSULE.y;
    return (
      <span
        key={`${x},${y}`}
        aria-hidden
        className={`${styles.capsule} ${isTarget ? styles.clogged : ""}`}
        style={{
          left: (x + 0.05) * tileSize,
          top: (y - 1) * tileSize,
          width: tileSize * 0.9,
          height: tileSize * 1.9,
          zIndex: getEntityZIndex(y),
        }}
      >
        <span className={styles.glass} />
      </span>
    );
  });
}
