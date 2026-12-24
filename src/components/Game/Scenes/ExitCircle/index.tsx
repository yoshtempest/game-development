import styles from "./styles.module.css";

type Props = {
  x: number;
  y: number;
  tileSize: number;
  /** Nome no chão. Sem ele o círculo fica mudo, como na sala dos portais. */
  label?: string;
};

/** Círculo azul que vibra no chão: pisar nele leva a outro lugar. */
export function ExitCircle({ x, y, tileSize, label }: Props) {
  const left = (x + 0.5) * tileSize;
  return (
    <>
      <span
        aria-hidden
        className={styles.exit}
        style={{
          left,
          top: (y + 0.6) * tileSize,
          width: tileSize * 1.5,
          height: tileSize * 1.5,
        }}
      >
        <span className={styles.wave} />
        <span className={styles.wave} />
        <span className={styles.wave} />
        <span className={styles.core} />
      </span>
      {label && (
        <span className={styles.label} style={{ left, top: y * tileSize }}>
          {label}
        </span>
      )}
    </>
  );
}
