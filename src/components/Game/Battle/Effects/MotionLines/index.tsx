import type { CSSProperties } from "react";

import styles from "./styles.module.css";

/** Um traço: posição, comprimento, espessura, duração da passada e atraso. */
type Line = {
  top: number;
  width: number;
  height: number;
  duration: number;
  delay: number;
};

/**
 * Valores fixos, e não sorteados: o componente re-renderiza junto com a cena e
 * um sorteio por render faria os traços pularem. Atrasos negativos para a
 * batalha já começar com traços na tela.
 */
const LINES: readonly Line[] = [
  { top: 8, width: 26, height: 5, duration: 1.5, delay: -0.2 },
  { top: 17, width: 16, height: 2, duration: 2.1, delay: -1.4 },
  { top: 25, width: 34, height: 7, duration: 1.3, delay: -0.8 },
  { top: 34, width: 20, height: 3, duration: 1.9, delay: -0.4 },
  { top: 42, width: 30, height: 4, duration: 1.6, delay: -1.1 },
  { top: 51, width: 14, height: 2, duration: 2.3, delay: -1.9 },
  { top: 60, width: 24, height: 6, duration: 1.4, delay: -0.6 },
  { top: 69, width: 18, height: 3, duration: 2, delay: -1.6 },
];

type Props = {
  /** `streaks` cruzam a tela; `radial` saem do centro (choque de domínios). */
  variant: "streaks" | "radial";
  paused?: boolean;
};

/**
 * Traços de movimento no fundo da batalha (issue #685). Só `transform` é
 * animado, então o custo fica na GPU e não passa pelo React.
 */
export function MotionLines({ variant, paused = false }: Props) {
  const style = {
    "--line-play": paused ? "paused" : "running",
  } as CSSProperties;

  if (variant === "radial") {
    return (
      <div className={styles.layer} style={style} aria-hidden>
        <div className={styles.radial} />
        <div className={`${styles.radial} ${styles.radialAlt}`} />
      </div>
    );
  }

  return (
    <div className={styles.layer} style={style} aria-hidden>
      {LINES.map((line) => (
        <span
          key={line.top}
          className={styles.streak}
          style={{
            top: `${line.top}%`,
            width: `${line.width}%`,
            height: line.height,
            animationDuration: `${line.duration}s`,
            animationDelay: `${line.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
