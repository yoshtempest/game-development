import type { Props, VastolordFormApi } from "./types";
import { useCallback, useEffect, useRef } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import { FOUR_THOUSAND_MS, ONE_THOUSAND_MS } from "@/data/ms";
import {
  clearGameInterval,
  setGameInterval,
  type GameIntervalId,
} from "@/utils/gameTicker";
import { useEagerState } from "@/hooks/useEagerState";

export const VASTOLORD_MULTIPLIER = 4;
export const VASTOLORD_DURATION_MS = 10_000;
const VASTOLORD_TICK_MS = 100;

/** Extensão de duração: +0.1s a cada 10% do dano base causado a um inimigo. */
export const VASTOLORD_DAMAGE_EXTEND_MS = 50;
/** Fração do dano base que gera uma extensão de VASTOLORD_DAMAGE_EXTEND_MS. */
export const VASTOLORD_DAMAGE_EXTEND_RATIO = 0.1;
/** Extensão de duração ao matar qualquer inimigo (inclusive summons) na forma. */
export const VASTOLORD_KILL_EXTEND_MS = 3 * ONE_THOUSAND_MS;

/** Duração total da animação de transformação (`transformating/*`). */
export const VASTOLORD_TRANSFORM_MS = FOUR_THOUSAND_MS;
/** Tempo de cada quadro da transformação (screamOne→screamTwo→screamThree→transformated). */
export const VASTOLORD_TRANSFORM_FRAME_MS = ONE_THOUSAND_MS;
export const VASTOLORD_TRANSFORM_FRAME_COUNT = 4;

/**
 * Passiva do marshadow: ao morrer, desperta a Forma Vastolord por `durationMs`.
 * A barra de vida volta a 100%, dano e armadura multiplicam por 4 e, se o
 * inimigo não for derrotado dentro do prazo, o jogador perde a batalha.
 *
 * A transformação ativa a sequência de sprites `transformating/` por
 * `VASTOLORD_TRANSFORM_MS` (1s por quadro), ao fim da qual o sprite volta ao
 * `idle` da forma. `vastolordActive` já é verdadeiro durante a animação — os
 * sprites do marshadow passam a vir exclusivamente de `vastolordForm/`.
 */
export function useVastolordForm({
  enabled,
  durationMs,
  isPausedRef,
  isEndingRef,
  onExpire,
  onSkip,
}: Props): VastolordFormApi {
  const [vastolordActive, setVastolordActive] = useEagerState(false);
  const [vastolordRemainingMs, setVastolordRemainingMs] = useEagerState(0);
  const [transformationFrame, setTransformationFrame] = useEagerState<
    number | null
  >(null);
  const remainingRef = useRef(0);
  const transformFrameTimerRef = useRef<GameIntervalId | null>(null);
  const onExpireRef = useLatestRef(onExpire);
  const onSkipRef = useLatestRef(onSkip);

  const triggerVastolord = useCallback(() => {
    if (!enabled) return;
    remainingRef.current = durationMs;
    setVastolordRemainingMs(durationMs);
    setVastolordActive(true);

    // Animação da transformação: screamOne → screamTwo → screamThree →
    // transformated, 1s por quadro; ao fim (`VASTOLORD_TRANSFORM_MS`) o
    // sprite volta ao idle da forma.
    if (transformFrameTimerRef.current) {
      clearGameInterval(transformFrameTimerRef.current);
      transformFrameTimerRef.current = null;
    }
    let frame = 0;
    setTransformationFrame(0);
    transformFrameTimerRef.current = setGameInterval(() => {
      frame += 1;
      if (frame >= VASTOLORD_TRANSFORM_FRAME_COUNT) {
        if (transformFrameTimerRef.current) {
          clearGameInterval(transformFrameTimerRef.current);
          transformFrameTimerRef.current = null;
        }
        setTransformationFrame(null);
        return;
      }
      setTransformationFrame(frame);
    }, VASTOLORD_TRANSFORM_FRAME_MS);
  }, [
    enabled,
    durationMs,
    setVastolordRemainingMs,
    setVastolordActive,
    setTransformationFrame,
  ]);

  const resetVastolord = useCallback(() => {
    remainingRef.current = 0;
    setVastolordRemainingMs(0);
    setVastolordActive(false);
    if (transformFrameTimerRef.current) {
      clearGameInterval(transformFrameTimerRef.current);
      transformFrameTimerRef.current = null;
    }
    setTransformationFrame(null);
  }, [setTransformationFrame, setVastolordActive, setVastolordRemainingMs]);

  /** Pula a animação de transformação Vastolord: vai direto ao último quadro. */
  const skipVastolordTransform = useCallback(() => {
    if (transformationFrame === null) return;
    if (transformFrameTimerRef.current) {
      clearGameInterval(transformFrameTimerRef.current);
      transformFrameTimerRef.current = null;
    }
    setTransformationFrame(null);
    onSkipRef.current?.();
  }, [transformationFrame, setTransformationFrame, onSkipRef]);

  const extendVastolord = useCallback(
    (ms: number) => {
      if (!vastolordActive) return;
      remainingRef.current = Math.max(0, remainingRef.current) + ms;
      setVastolordRemainingMs(remainingRef.current);
    },
    [setVastolordRemainingMs, vastolordActive],
  );

  useEffect(() => {
    return () => {
      if (transformFrameTimerRef.current) {
        clearGameInterval(transformFrameTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!vastolordActive) return;

    const interval = setGameInterval(() => {
      if (isPausedRef?.current || isEndingRef?.current.current) return;
      if (remainingRef.current <= 0) return;
      const next = Math.max(0, remainingRef.current - VASTOLORD_TICK_MS);
      remainingRef.current = next;
      setVastolordRemainingMs(next);

      if (next <= 0) {
        setVastolordActive(false);
        onExpireRef.current();
      }
    }, VASTOLORD_TICK_MS);

    return () => clearGameInterval(interval);
  }, [
    vastolordActive,
    isPausedRef,
    isEndingRef,
    onExpireRef,
    setVastolordRemainingMs,
    setVastolordActive,
  ]);

  return {
    vastolordActive,
    vastolordRemainingMs,
    transformationFrame,
    triggerVastolord,
    resetVastolord,
    extendVastolord,
    skipVastolordTransform,
  };
}
