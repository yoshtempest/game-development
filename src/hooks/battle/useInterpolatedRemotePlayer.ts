import { useCallback, useEffect, useRef, useState } from "react";

/** Frame do jogador remoto como chega pelo socket (~10 Hz). */
export type RemotePlayerFrame = {
  x: number;
  y: number;
  hp: number;
  state?: string;
  direction?: Direction;
  character?: string;
};

/**
 * Predição (dead reckoning) do movimento remoto. Os pacotes chegam a ~10 Hz,
 * então extrapolamos a posição pela velocidade medida entre os dois últimos
 * pacotes por até `MAX_PREDICTION_MS`. O pacote seguinte corrige o desvio — é a
 * parte de "client-side prediction" do avatar do outro jogador.
 */
const MAX_PREDICTION_MS = 100;

/** Erro acima disto não é suavizado: é correção de previsão (teleporte). */
const SNAP_DISTANCE = 96;

/** Abaixo disto o avatar conta como parado e o RAF para (economiza renders). */
const SETTLE_DISTANCE = 0.5;

/** Constante de suavização (ms). Frame-rate independente, ao contrário do lerp por frame. */
const SMOOTH_MS = 40;

/** Velocidade acima disto é salto de correção, não movimento: não extrapola. */
const MAX_SPEED = 4;

/** Nada é atualizado no React abaixo disto (evita render por subpixel). */
const RENDER_EPSILON = 0.05;

type Point = { x: number; y: number };
type Sample = Point & { at: number };

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Interpola **e prevê** a posição do jogador remoto no cliente que hospeda a
 * batalha (líder do co-op ou qualquer lado do PvP).
 *
 * - O alvo mais recente fica num ref e o RAF o persegue a cada frame.
 * - Entre pacotes o alvo é extrapolado pela velocidade medida; quando o pacote
 *   novo chega o desvio é corrigido suavemente (ou na hora, se for grande).
 * - O loop para quando o avatar alcança o alvo: parado, ninguém re-renderiza.
 */
export function useInterpolatedRemotePlayer(
  target: RemotePlayerFrame | null,
): Point | null {
  const [position, setPosition] = useState<Point | null>(
    target ? { x: target.x, y: target.y } : null,
  );

  const currentRef = useRef<Point | null>(position);
  const sampleRef = useRef<Sample | null>(
    target ? { x: target.x, y: target.y, at: performance.now() } : null,
  );
  const velocityRef = useRef<Point>({ x: 0, y: 0 });
  const rafRef = useRef(0);
  const lastTickRef = useRef(0);

  // `frame` nomeado dentro do useCallback: o RAF se reagenda sozinho sem entrar
  // nas deps (que reiniciariam o loop a cada render).
  const tick = useCallback(function frame() {
    const sample = sampleRef.current;
    if (!sample) {
      rafRef.current = 0;
      return;
    }

    const now = performance.now();
    const previousTick = lastTickRef.current || now;
    const dt = Math.min(now - previousTick, 64);
    lastTickRef.current = now;

    const predictMs = Math.min(now - sample.at, MAX_PREDICTION_MS);
    const predicted: Point = {
      x: sample.x + velocityRef.current.x * predictMs,
      y: sample.y + velocityRef.current.y * predictMs,
    };

    const current = currentRef.current ?? { ...predicted };
    const error = distance(current, predicted);

    let next: Point;
    if (error > SNAP_DISTANCE) {
      // Previsão errada por muito: corrige de uma vez em vez de deslizar.
      next = predicted;
    } else {
      const t = 1 - Math.exp(-dt / SMOOTH_MS);
      next = {
        x: current.x + (predicted.x - current.x) * t,
        y: current.y + (predicted.y - current.y) * t,
      };
    }

    const moved = distance(current, next) > RENDER_EPSILON;
    currentRef.current = next;
    if (moved) setPosition(next);

    const converged = distance(next, predicted) <= SETTLE_DISTANCE;
    const noVelocity =
      velocityRef.current.x === 0 && velocityRef.current.y === 0;
    const extrapolationDone =
      noVelocity || now - sample.at >= MAX_PREDICTION_MS;
    if (converged && extrapolationDone) {
      rafRef.current = 0;
      return;
    }
    rafRef.current = requestAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!target) return;
    const now = performance.now();
    const previous = sampleRef.current;

    if (previous) {
      const dt = now - previous.at;
      if (dt > 0) {
        const vx = (target.x - previous.x) / dt;
        const vy = (target.y - previous.y) / dt;
        // Salto de correção gera velocidade absurda; zero evita extrapolar lixo.
        velocityRef.current = {
          x: Math.abs(vx) <= MAX_SPEED ? vx : 0,
          y: Math.abs(vy) <= MAX_SPEED ? vy : 0,
        };
      }
    }

    sampleRef.current = { x: target.x, y: target.y, at: now };

    if (!currentRef.current) {
      const next = { x: target.x, y: target.y };
      currentRef.current = next;
      setPosition(next);
    }

    // Um pacote novo pode chegar com o loop parado; religa a perseguição.
    if (!rafRef.current) {
      lastTickRef.current = now;
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [target, tick]);

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    },
    [],
  );

  return position;
}
