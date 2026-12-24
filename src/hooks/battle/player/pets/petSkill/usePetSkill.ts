import type { Props } from "./types";
import { useCallback, useEffect, useRef } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import {
  ABILITY_COOLDOWN_TICK_MS,
  useCooldownPauseTick,
} from "@/hooks/battle/utilities/useCooldowns";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";
import { useEagerState } from "@/hooks/useEagerState";

export function usePetSkillCooldown({
  enabled,
  cooldownMs,
  isPaused,
  isPausedRef,
  onTrigger,
}: Props) {
  const [remaining, setRemaining] = useEagerState(0);
  const [isActive, setIsActive] = useEagerState(false);
  const readyAtRef = useRef(0);
  const cooldownMsRef = useLatestRef(cooldownMs);
  const onTriggerRef = useLatestRef(onTrigger);

  useEffect(() => {
    if (!enabled) {
      readyAtRef.current = 0;
      setRemaining(0);
      setIsActive(false);
    }
  }, [enabled, setIsActive, setRemaining]);

  const cooldownTick = useCooldownPauseTick({ readyAtRef, isPausedRef });

  useEffect(() => {
    if (!isActive || isPaused) return;

    const id = setGameInterval(() => {
      if (!cooldownTick()) return;
      const left = Math.max(0, (readyAtRef.current - Date.now()) / 1000);
      setRemaining(left);
      if (left <= 0) setIsActive(false);
    }, ABILITY_COOLDOWN_TICK_MS);

    return () => clearGameInterval(id);
  }, [cooldownTick, isActive, isPaused, setIsActive, setRemaining]);

  const trigger = useCallback(() => {
    if (!enabled || Date.now() < readyAtRef.current) return;
    readyAtRef.current = Date.now() + cooldownMsRef.current;
    setRemaining(cooldownMsRef.current / 1000);
    setIsActive(true);
    onTriggerRef.current();
  }, [enabled, cooldownMsRef, setRemaining, setIsActive, onTriggerRef]);

  const reset = useCallback(() => {
    readyAtRef.current = 0;
    setRemaining(0);
    setIsActive(false);
  }, [setIsActive, setRemaining]);

  return {
    remaining,
    ready: enabled && !isActive,
    trigger,
    reset,
  };
}
