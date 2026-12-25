import { useEffect, useRef, useState } from "react";

import { useGameControlsLayer } from "@/hooks/game/useGameControlsLayer";
import { useLatestRef } from "@/hooks/useLatestRef";
import {
  CAT_MIND_CALM_IMAGE_MS,
  CAT_MIND_IMAGE_MS,
  CAT_MIND_MS,
  type CatMindMode,
} from "@/data/scene/catMind";
import { loadMindImages } from "./loadMindImages";
import styles from "./styles.module.css";

type Props = {
  mode: CatMindMode;
  onDone: () => void;
};

const block = () => true;

/**
 * Cinco segundos de imagens aleatórias do jogo na tela toda. O sorteio anda a
 * cada 5 ms, e cada quadro mostra a da vez. Cancelar encerra na hora.
 */
export function MindFlash({ mode, onDone }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const onDoneRef = useLatestRef(onDone);

  useGameControlsLayer(
    {
      onUp: block,
      onDown: block,
      onLeft: block,
      onRight: block,
      onConfirm: block,
      onCancel: () => {
        onDoneRef.current();
        return true;
      },
      blockGlobalOpen: true,
    },
    [],
  );

  useEffect(() => {
    let frame = 0;
    let isCancelled = false;
    const abort = new AbortController();

    void loadMindImages(abort.signal).then((images) => {
      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d");
      if (isCancelled) return;
      if (!canvas || !context || images.length === 0) {
        onDoneRef.current();
        return;
      }
      setIsLoading(false);

      const imageMs = mode === "calm" ? CAT_MIND_CALM_IMAGE_MS : CAT_MIND_IMAGE_MS;
      const startedAt = performance.now();
      let lastStep = -1;
      let current = 0;
      let previous = 0;

      const draw = (now: number) => {
        const elapsed = Math.max(0, now - startedAt);
        if (elapsed >= CAT_MIND_MS) {
          onDoneRef.current();
          return;
        }
        const step = Math.floor(elapsed / imageMs);
        if (step !== lastStep) {
          lastStep = step;
          previous = current;
          // Pula a que está na tela: repetida, a troca não apareceria.
          const jump = 1 + Math.floor(Math.random() * (images.length - 1));
          current = (current + jump) % images.length;
        }
        const { width, height } = canvas;
        const image = images[current];
        const old = images[previous];
        context.globalAlpha = 1;
        if (mode === "calm" && old) {
          context.drawImage(old, 0, 0, width, height);
          context.globalAlpha = (elapsed % imageMs) / imageMs;
        }
        if (image) context.drawImage(image, 0, 0, width, height);
        frame = requestAnimationFrame(draw);
      };
      frame = requestAnimationFrame(draw);
    });

    return () => {
      isCancelled = true;
      abort.abort();
      cancelAnimationFrame(frame);
    };
  }, [mode, onDoneRef]);

  return (
    <div className={styles.overlay}>
      <canvas ref={canvasRef} className={styles.canvas} width={640} height={360} />
      {isLoading && <p className={styles.loading}>O gato fecha os olhos...</p>}
    </div>
  );
}
