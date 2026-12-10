import { memo, useEffect, useState } from "react";

import type { GameRoomChannel } from "@/services/gameroom";

import styles from "./styles.module.css";

/**
 * Janela de amostragem do FPS/ms. Atualizar a cada frame faria o próprio HUD
 * custar o desempenho que ele mede; 500 ms dá uma leitura estável sem piscar.
 */
const SAMPLE_MS = 500;

/**
 * Intervalo entre dois pings ao gameroom. O `echo` é leve, mas não precisa
 * competir com o tráfego da partida; 2 s já mostra a tendência.
 */
const PING_INTERVAL_MS = 2000;

type Stats = {
  /** Quadros por segundo medidos na última janela. */
  fps: number;
  /** Tempo médio de um quadro, em ms (o "MS" que o jogador sente). */
  frameMs: number;
  /** Round trip com o gameroom em ms; `null` sem conexão. */
  ping: number | null;
};

type Props = {
  /** Canal online da aba, estável durante toda a sessão. */
  channel: GameRoomChannel;
};

/**
 * HUD de desempenho do jogador no canto superior esquerdo do modo online.
 *
 * Mostra FPS, ms por quadro e ping. O FPS/ms sai de um loop de
 * `requestAnimationFrame` (o mesmo relógio que desenha o jogo) medido em
 * janelas de 500 ms; o ping é o `echo` do gameroom, consultado a cada 2 s. Nada
 * aqui abre um segundo socket nem mexe no estado da partida — é só leitura.
 *
 * `memo` porque o `channel` é uma instância única: as atualizações de sala (que
 * repintam o `GameApp`) não precisam repintar o HUD.
 */
export const PerformanceOverlay = memo(function PerformanceOverlay({
  channel,
}: Props) {
  const [stats, setStats] = useState<Stats>({
    fps: 0,
    frameMs: 0,
    ping: null,
  });

  // FPS e tempo de quadro.
  useEffect(() => {
    let raf = 0;
    let frames = 0;
    let windowStart = performance.now();

    const tick = (now: number) => {
      frames += 1;
      const elapsed = now - windowStart;
      if (elapsed >= SAMPLE_MS) {
        const fps = (frames * 1000) / elapsed;
        setStats((prev) => ({
          ...prev,
          fps: Math.round(fps),
          frameMs: Math.round((elapsed / frames) * 10) / 10,
        }));
        frames = 0;
        windowStart = now;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Ping: mede, espera a resposta e só então agenda a próxima. Encadear pelo
  // `then` evita empilhar pedidos quando a rede demora ou o socket está caindo.
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const measure = () => {
      void channel.ping().then((value) => {
        if (!active) return;
        setStats((prev) => ({
          ...prev,
          ping: value == null ? null : Math.round(value),
        }));
        timer = setTimeout(measure, PING_INTERVAL_MS);
      });
    };

    measure();

    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [channel]);

  const pingText = stats.ping == null ? "—" : String(stats.ping);

  return (
    <div className={styles.hud} aria-hidden>
      <div className={styles.row}>
        <span className={styles.label}>FPS</span>
        <span className={styles.value}>{stats.fps}</span>
      </div>
      <div className={styles.row}>
        <span className={styles.label}>MS</span>
        <span className={styles.value}>{stats.frameMs.toFixed(1)}</span>
      </div>
      <div className={styles.row}>
        <span className={styles.label}>PING</span>
        <span className={styles.value}>{pingText}</span>
      </div>
    </div>
  );
});
