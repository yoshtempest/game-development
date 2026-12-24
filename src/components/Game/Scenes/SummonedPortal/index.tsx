import { babidiPortalPath } from "@/legacy/babidiPortals/utils/babidiPortalPath";
import { getEntityZIndex } from "@/utils/entityDepth";
import { getNpcCenterX } from "@/utils/npcCenter";
import styles from "./styles.module.css";

type Props = {
  x: number;
  y: number;
  tileSize: number;
};

/** Portal que se abre na cena, atrás de quem pisa no tile dele. */
export function SummonedPortal({ x, y, tileSize }: Props) {
  return (
    <img
      decoding="async"
      className={styles.portal}
      style={{
        left: getNpcCenterX(x, tileSize),
        top: (y + 1) * tileSize,
        width: tileSize * 1.5,
        // Abaixo do jogador e da sombra dele no mesmo tile.
        zIndex: getEntityZIndex(y) - 2,
      }}
      src={babidiPortalPath("default")}
      alt=""
    />
  );
}
