import { useCallback, useEffect, useRef } from "react";
import type { DamageNumber } from "@/hooks/battle/damage/numbers/types";
import { useLatestRef } from "@/hooks/useLatestRef";
import { hasReducedEffects } from "@/utils/reducedEffects";
import {
  clearGameInterval,
  GAME_TICK_MS,
  setGameInterval,
  type GameIntervalId,
} from "@/utils/gameTicker";

const MAX_INTENSITY = 50;
const MAX_DAMAGE_FOR_INTENSITY = 200;
const INTENSITY_PER_DAMAGE = 0.25;
/** Por tick de 20 ms (equivale a 0.88 a 60 quadros/s). */
const SHAKE_DECAY = 0.858;
const MIN_INTENSITY = 0.1;
/** Intensidade do tremor enquanto um projétil terrestre detona atravessa a arena. */
const EXTERNAL_SHAKE_INTENSITY = 1;
/** Tremor leve e contínuo enquanto o Vastolord grita na transformação. */
const SCREAM_SHAKE_INTENSITY = 4;

type Offset = { x: number; y: number };

/**
 * Tremor da câmera. Chama `applyOffset` a cada passo em vez de guardar o valor
 * em estado: como estado, cada passo do tremor refazia a batalha inteira para
 * mover dois elementos.
 */
export function useCameraShake(
  applyOffset: (offset: Offset) => void,
  damageNumbers: DamageNumber[],
  externalShake = false,
  burstActive = false,
  screamShake = false,
) {
  const intensityRef = useRef(0);
  const runningRef = useRef(false);
  const intervalRef = useRef<GameIntervalId | null>(null);
  const seenIdsRef = useRef<Set<number>>(new Set());
  const applyOffsetRef = useLatestRef(applyOffset);
  const externalShakeRef = useRef(externalShake);
  externalShakeRef.current = externalShake;
  const screamShakeRef = useRef(screamShake);
  screamShakeRef.current = screamShake;

  const startLoop = useCallback(() => {
    if (runningRef.current || hasReducedEffects()) return;
    runningRef.current = true;

    const step = () => {
      // Fontes "vivas": seguram a intensidade fixa enquanto estão ativas. O
      // grito do Vastolord entra na mesma mecânica, com intensidade menor.
      const liveExternal = externalShakeRef.current;
      const liveScream = screamShakeRef.current;
      const live = liveExternal || liveScream;
      const intensity = liveExternal
        ? EXTERNAL_SHAKE_INTENSITY
        : liveScream
          ? SCREAM_SHAKE_INTENSITY
          : intensityRef.current;
      if (intensity <= MIN_INTENSITY && !live) {
        intensityRef.current = 0;
        runningRef.current = false;
        clearGameInterval(intervalRef.current);
        applyOffsetRef.current({ x: 0, y: 0 });
        return;
      }
      intensityRef.current = intensity * SHAKE_DECAY;
      applyOffsetRef.current({
        x: (Math.random() * 2 - 1) * intensity,
        y: (Math.random() * 2 - 1) * intensity,
      });
    };

    intervalRef.current = setGameInterval(step, GAME_TICK_MS);
  }, [applyOffsetRef]);

  useEffect(() => {
    if (externalShake && !runningRef.current) {
      intensityRef.current = EXTERNAL_SHAKE_INTENSITY;
      startLoop();
    }
  }, [externalShake, startLoop]);

  useEffect(() => {
    if (burstActive && !runningRef.current) {
      intensityRef.current = EXTERNAL_SHAKE_INTENSITY * 0.8;
      startLoop();
    }
  }, [burstActive, startLoop]);

  useEffect(() => {
    if (screamShake && !runningRef.current) {
      intensityRef.current = SCREAM_SHAKE_INTENSITY;
      startLoop();
    }
  }, [screamShake, startLoop]);

  useEffect(() => {
    const seen = seenIdsRef.current;
    let added = 0;
    for (const n of damageNumbers) {
      if (seen.has(n.id)) continue;
      seen.add(n.id);
      if (n.value > 0) added += n.value;
    }
    if (added <= 0) return;

    intensityRef.current = Math.min(
      MAX_INTENSITY,
      intensityRef.current +
        Math.min(added, MAX_DAMAGE_FOR_INTENSITY) * INTENSITY_PER_DAMAGE,
    );
    startLoop();
  }, [damageNumbers, startLoop]);

  useEffect(() => {
    return () => {
      clearGameInterval(intervalRef.current);
      runningRef.current = false;
    };
  }, []);
}
