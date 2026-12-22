import { MAX_SPELL_LEVEL } from "@/data/characters/mage/spellLevels";

import styles from "./styles.module.css";

const RADIUS = 46;
/** Fração da volta ocupada por cada barrinha; o resto é o vão entre elas. */
const ARC = 0.29;

type Props = {
  /** 0 a 3, com fração. */
  progress: number;
};

/** Três barrinhas em volta do botão, uma por nível de carga (issue #723). */
export function ChargeBars({ progress }: Props) {
  return (
    <svg className={styles.bars} viewBox="0 0 100 100" aria-hidden>
      {Array.from({ length: MAX_SPELL_LEVEL }, (_, index) => {
        const filled = Math.min(1, Math.max(0, progress - index));
        const rotate = -90 + index * (360 / MAX_SPELL_LEVEL) + 8;
        const common = {
          cx: 50,
          cy: 50,
          r: RADIUS,
          pathLength: 1,
          transform: `rotate(${rotate} 50 50)`,
        };
        return (
          <g key={index}>
            <circle
              {...common}
              className={styles.barTrack}
              strokeDasharray={`${ARC} 1`}
            />
            {filled > 0 && (
              <circle
                {...common}
                className={filled >= 1 ? styles.barFull : styles.bar}
                strokeDasharray={`${ARC * filled} 1`}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
