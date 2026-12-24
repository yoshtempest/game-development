import { BAAL_CANDLES } from "@/data/scene/baalHouse";
import { MAP_GRID_COLS, MAP_GRID_ROWS } from "@/data/grid";
import styles from "./styles.module.css";

type Props = {
  tileSize: number;
};

/** Labaredas ao longo das paredes; números ímpares para não alinhar com a tela. */
const FLAMES = Array.from({ length: 13 }, (_, i) => i);

/** Casa do Baal em chamas: fogo nas bordas e velas em volta dele. */
export function BurningHouse({ tileSize }: Props) {
  const width = MAP_GRID_COLS * tileSize;
  const height = MAP_GRID_ROWS * tileSize;
  return (
    <>
      <span aria-hidden className={styles.glow} style={{ width, height }} />
      {FLAMES.map((i) => (
        <span
          key={i}
          aria-hidden
          className={styles.flame}
          style={{
            left: (i / (FLAMES.length - 1)) * (width - tileSize * 1.6),
            top: tileSize * (i % 2 ? 0 : 0.4),
            width: tileSize * 1.6,
            height: tileSize * 2.2,
            animationDelay: `${(i * 173) % 700}ms`,
          }}
        />
      ))}
      {BAAL_CANDLES.map(({ x, y }) => (
        <span
          key={`${x},${y}`}
          aria-hidden
          className={styles.candle}
          style={{
            left: (x + 0.36) * tileSize,
            top: (y + 0.1) * tileSize,
            width: tileSize * 0.28,
            height: tileSize * 0.8,
          }}
        >
          <span
            className={styles.wick}
            style={{ animationDelay: `${(x * 131) % 500}ms` }}
          />
        </span>
      ))}
    </>
  );
}
