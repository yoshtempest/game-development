import { useEffect, useState } from "react";

import { ENERGY_FRAME_MS } from "@/data/sprites/energyFrames";

import styles from "./styles.module.css";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";

type Props = {
  /** Quadros da pasta `energy/` do personagem, na ordem da animação. */
  frames: string[];
};

/**
 * Energia fluindo em volta do personagem enquanto ele carrega (#739). Todos os
 * quadros ficam montados e só a visibilidade alterna: trocar o `src` piscaria
 * enquanto a imagem seguinte carrega.
 */
export function EnergyFlow({ frames }: Props) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setGameInterval(
      () => setCurrent((frame) => (frame + 1) % frames.length),
      ENERGY_FRAME_MS,
    );
    return () => clearGameInterval(timer);
  }, [frames.length]);

  return (
    <div className={styles.flow}>
      {frames.map((src, index) => (
        <img
          key={src}
          decoding="async"
          src={src}
          alt=""
          className={styles.frame}
          style={{ visibility: index === current ? "visible" : "hidden" }}
        />
      ))}
    </div>
  );
}
