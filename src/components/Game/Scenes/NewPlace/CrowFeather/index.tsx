import { Feather } from "lucide-react";

import { getEntityZIndex } from "@/utils/entityDepth";
import styles from "./styles.module.css";

type Props = {
  x: number;
  y: number;
  tileSize: number;
};

/** Pena de um dos corvos da Cidadela, caída no chão. */
export function CrowFeather({ x, y, tileSize }: Props) {
  return (
    <span
      aria-hidden
      className={styles.feather}
      style={{
        left: (x + 0.5) * tileSize,
        top: (y + 0.5) * tileSize,
        zIndex: getEntityZIndex(y) - 1,
      }}
    >
      <Feather size={tileSize * 0.7} strokeWidth={2.2} />
    </span>
  );
}
