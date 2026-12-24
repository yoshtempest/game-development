import { useEffect, useRef, useState } from "react";
import { getEntityZIndex } from "@/utils/entityDepth";
import { reducedEffectsStore } from "@/utils/reducedEffects";
import styles from "./styles.module.css";

/** Quem corre não acumula ondas: as mais velhas saem antes de terminar. */
const MAX_STEPS = 4;

type Step = { id: number; gridX: number; gridY: number };

type Props = {
  gridX: number;
  gridY: number;
  TILE_SIZE: number;
};

/** Ondas que abrem e somem no tile que o jogador acabou de deixar (#674). */
export function Footsteps({ gridX, gridY, TILE_SIZE }: Props) {
  const isReduced = reducedEffectsStore.useValue();
  const [steps, setSteps] = useState<Step[]>([]);
  const lastRef = useRef({ gridX, gridY });
  const nextIdRef = useRef(0);

  useEffect(() => {
    const left = lastRef.current;
    if (left.gridX === gridX && left.gridY === gridY) return;
    lastRef.current = { gridX, gridY };
    if (isReduced) return;
    const step = { id: nextIdRef.current++, ...left };
    setSteps((prev) => [...prev.slice(1 - MAX_STEPS), step]);
  }, [gridX, gridY, isReduced]);

  return steps.map((step) => (
    <span
      key={step.id}
      aria-hidden
      className={styles.ring}
      style={{
        left: (step.gridX + 0.5) * TILE_SIZE,
        top: (step.gridY + 0.85) * TILE_SIZE,
        width: TILE_SIZE * 0.7,
        height: TILE_SIZE * 0.3,
        zIndex: getEntityZIndex(step.gridY) - 2,
      }}
      onAnimationEnd={() =>
        setSteps((prev) => prev.filter(({ id }) => id !== step.id))
      }
    />
  ));
}
