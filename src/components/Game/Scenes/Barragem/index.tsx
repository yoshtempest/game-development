import { ExitCircle } from "@/components/Game/Scenes/ExitCircle";
import {
  BARRAGEM_PIER,
  BARRAGEM_SHORE_Y,
  barragem,
} from "@/maps/barragem";
import {
  BARRAGEM_BOCAINA_ROAD,
  BARRAGEM_BUCKET,
  BARRAGEM_DIG_SPOTS,
  BARRAGEM_EXIT,
} from "@/scenes/barragem/one/position";
import { itemPath } from "@/utils/paths";
import styles from "./styles.module.css";

type Props = {
  tileSize: number;
  /** Onde a boia está na água. */
  bobber: { x: number; y: number } | null;
};

/**
 * Cenário da barragem em CSS: ainda não há fundo desenhado para ela. Quando
 * houver, basta passar `background` à cena e tirar água, grama e píer daqui.
 */
export function BarragemWorld({ tileSize, bobber }: Props) {
  const box = (x: number, y: number, width: number, height: number) => ({
    left: x * tileSize,
    top: y * tileSize,
    width: width * tileSize,
    height: height * tileSize,
  });
  const cols = barragem[0]?.length ?? 0;
  const rows = barragem.length;

  return (
    <>
      <span
        aria-hidden
        className={styles.grass}
        style={box(0, BARRAGEM_SHORE_Y, cols, rows - BARRAGEM_SHORE_Y)}
      />
      <span
        aria-hidden
        className={styles.water}
        style={box(0, 0, cols, BARRAGEM_SHORE_Y)}
      />
      <span
        aria-hidden
        className={styles.pier}
        style={box(
          BARRAGEM_PIER.x,
          BARRAGEM_PIER.top,
          1,
          BARRAGEM_SHORE_Y - BARRAGEM_PIER.top + 0.4,
        )}
      />
      <span
        aria-hidden
        className={styles.trail}
        style={box(BARRAGEM_EXIT.x, BARRAGEM_EXIT.y - 1, 1, 2)}
      />
      <ExitCircle
        {...BARRAGEM_BOCAINA_ROAD}
        tileSize={tileSize}
        label="Bocaina"
      />
      {BARRAGEM_DIG_SPOTS.map(({ x, y }) => (
        <span
          key={`${x},${y}`}
          aria-hidden
          className={styles.dirt}
          style={box(x, y + 0.3, 1, 0.6)}
        />
      ))}
      <span
        className={styles.bucket}
        style={box(BARRAGEM_BUCKET.x + 0.15, BARRAGEM_BUCKET.y + 0.2, 0.7, 0.7)}
      >
        <img
          decoding="async"
          src={itemPath("baits/bait_worm.webp")}
          alt="Balde de iscas"
        />
      </span>
      {bobber && (
        <span
          aria-hidden
          className={styles.bobber}
          style={box(bobber.x + 0.35, bobber.y + 0.35, 0.3, 0.3)}
        />
      )}
    </>
  );
}
