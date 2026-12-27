import { useEffect, useRef, useState } from "react";

import { useLatestRef } from "@/hooks/useLatestRef";
import {
  ENERGY_EXTRA_INTERVAL_MS,
  ENERGY_FRAME_MS,
} from "@/data/sprites/energyFrames";
import { ProjectileConstants } from "@/data/projectile";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";

import styles from "./styles.module.css";

type Props = {
  /** Quadros de `inFight/energy/`, na ordem da animação. */
  frames: string[];
  /** Onomatopeias de `inFight/energy/extras/` que aparecem ao redor. */
  extras: string[];
  direction: Direction;
};

type ExtraSpot = {
  id: number;
  src: string;
  left: number;
  top: number;
};

type ExtrasState = {
  current: ExtraSpot;
  previous: ExtraSpot | null;
};

/** O container do jogador tem a mesma proporção do mapa de batalha. */
const PLAYER_BOX_ASPECT =
  ProjectileConstants.MAP_WIDTH / ProjectileConstants.MAP_HEIGHT;

/** Raio (em altura do personagem) do anel onde os extras nascem. */
const EXTRA_MIN_RADIUS = 0.32;
const EXTRA_MAX_RADIUS = 0.45;

/**
 * Carga de energia do SrGuaxinim (#739): os quadros ficam ao lado do
 * personagem, do lado em que ele olha, e as onomatopeias de `extras/` surgem
 * em posições aleatórias ao redor — uma a cada segundo, com a anterior saindo
 * em fade-out. Todos os quadros ficam montados e só a visibilidade alterna:
 * trocar o `src` piscaria enquanto a imagem seguinte carrega.
 */
export function SrGuaxinimEnergyFlow({ frames, extras, direction }: Props) {
  const [currentFrame, setCurrentFrame] = useState(0);
  const [extrasState, setExtrasState] = useState<ExtrasState | null>(null);
  const nextIdRef = useRef(0);
  const extrasRef = useLatestRef(extras);

  useEffect(() => {
    const timer = setGameInterval(
      () => setCurrentFrame((frame) => (frame + 1) % frames.length),
      ENERGY_FRAME_MS,
    );
    return () => clearGameInterval(timer);
  }, [frames.length]);

  useEffect(() => {
    if (extrasRef.current.length === 0) return;

    function spawnExtra() {
      const available = extrasRef.current;
      const src = available[Math.floor(Math.random() * available.length)];
      if (!src) return;

      const angle = Math.random() * Math.PI * 2;
      const radius =
        EXTRA_MIN_RADIUS +
        Math.random() * (EXTRA_MAX_RADIUS - EXTRA_MIN_RADIUS);
      const spot: ExtraSpot = {
        id: nextIdRef.current++,
        src,
        left: 50 + Math.cos(angle) * radius * (100 / PLAYER_BOX_ASPECT),
        top: 50 + Math.sin(angle) * radius * 100,
      };

      setExtrasState((previous) => ({
        current: spot,
        previous: previous?.current ?? null,
      }));
    }

    spawnExtra();
    const timer = setGameInterval(spawnExtra, ENERGY_EXTRA_INTERVAL_MS);
    return () => clearGameInterval(timer);
  }, [extrasRef]);

  function handlePreviousEnd(id: number) {
    setExtrasState((previous) =>
      previous?.previous?.id === id
        ? { ...previous, previous: null }
        : previous,
    );
  }

  const sideClass = direction === "left" ? styles.left : styles.right;

  return (
    <div className={`${styles.root} ${sideClass}`} aria-hidden>
      <div className={styles.frames}>
        {frames.map((src, index) => (
          <img
            key={src}
            decoding="async"
            src={src}
            alt=""
            className={styles.frame}
            style={{ visibility: index === currentFrame ? "visible" : "hidden" }}
          />
        ))}
      </div>

      {extrasState?.previous && (
        <img
          key={`previous-${extrasState.previous.id}`}
          decoding="async"
          src={extrasState.previous.src}
          alt=""
          className={`${styles.extra} ${styles.extraOut}`}
          style={{
            left: `${extrasState.previous.left}%`,
            top: `${extrasState.previous.top}%`,
          }}
          onAnimationEnd={() =>
            handlePreviousEnd(extrasState.previous?.id ?? -1)
          }
        />
      )}

      {extrasState && (
        <img
          key={`current-${extrasState.current.id}`}
          decoding="async"
          src={extrasState.current.src}
          alt=""
          className={`${styles.extra} ${styles.extraIn}`}
          style={{
            left: `${extrasState.current.left}%`,
            top: `${extrasState.current.top}%`,
          }}
        />
      )}
    </div>
  );
}
