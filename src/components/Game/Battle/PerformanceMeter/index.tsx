import { useEffect, useRef } from "react";
import { getRenderEvery, takeRenderCosts } from "@/utils/battlePerformance";
import { performanceMeterStore } from "@/utils/performanceMeter";
import styles from "./styles.module.css";

/** Quadro acima disso (menos de 30 por segundo) já se nota como engasgo. */
const SLOW_FRAME_MS = 33;
const REFRESH_MS = 1000;

export function PerformanceMeter() {
  const isOn = performanceMeterStore.useValue();
  return isOn ? <MeterPanel /> : null;
}

/** Escreve direto no elemento: medir por estado pesaria no que está medindo. */
function MeterPanel() {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frames = 0;
    let slowFrames = 0;
    let lastFrameAt = performance.now();
    let windowStart = lastFrameAt;
    // Descarta os desenhos feitos antes de o medidor abrir.
    takeRenderCosts();

    const measure = (now: number) => {
      frames += 1;
      if (now - lastFrameAt > SLOW_FRAME_MS) slowFrames += 1;
      lastFrameAt = now;

      const elapsed = now - windowStart;
      if (elapsed >= REFRESH_MS) {
        const fps = Math.round((frames * 1000) / elapsed);
        const { count, averageMs } = takeRenderCosts();
        const mode = getRenderEvery() > 1 ? "ligado" : "desligado";
        if (panelRef.current) {
          panelRef.current.textContent = [
            `FPS: ${fps}`,
            `Quadros lentos: ${slowFrames}`,
            `Desenho: ${averageMs.toFixed(1)} ms (${count}x)`,
            `Modo desempenho: ${mode}`,
          ].join("\n");
        }
        frames = 0;
        slowFrames = 0;
        windowStart = now;
      }
      frameId = requestAnimationFrame(measure);
    };

    let frameId = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <div ref={panelRef} className={styles.panel} aria-hidden="true">
      Medindo…
    </div>
  );
}
