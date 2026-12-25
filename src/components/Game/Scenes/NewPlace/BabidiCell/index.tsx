import { getEntityZIndex } from "@/utils/entityDepth";
import styles from "./styles.module.css";

type Props = {
  x: number;
  y: number;
  tileSize: number;
  isOpen: boolean;
};

/** Grades da cela do Babidi; abertas, sobra só a moldura. */
export function BabidiCell({ x, y, tileSize, isOpen }: Props) {
  return (
    <span
      aria-hidden
      className={`${styles.cell} ${isOpen ? styles.open : ""}`}
      style={{
        left: (x - 0.3) * tileSize,
        top: (y - 0.55) * tileSize,
        width: tileSize * 1.6,
        height: tileSize * 2,
        zIndex: getEntityZIndex(y) + 1,
      }}
    />
  );
}
