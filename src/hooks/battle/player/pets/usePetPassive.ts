import { useEffect, useRef, useCallback } from "react";
import type { PetPassiveEffect } from "@/data/characters/pets/petSkills";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";

type Props = {
  passiveEffect: PetPassiveEffect | null;
  enabled: boolean;
  isPaused: boolean;
};

export function usePetPassive({ passiveEffect, enabled, isPaused }: Props) {
  const oneHitShieldRef = useRef(false);

  useEffect(() => {
    if (!enabled || !passiveEffect || passiveEffect.kind !== "oneHitShield") {
      oneHitShieldRef.current = false;
      return;
    }
    if (isPaused) return;

    const id = setGameInterval(() => {
      oneHitShieldRef.current = true;
    }, passiveEffect.cooldownMs);

    return () => {
      clearGameInterval(id);
      oneHitShieldRef.current = false;
    };
  }, [enabled, passiveEffect, isPaused]);

  const reset = useCallback(() => {
    oneHitShieldRef.current = false;
  }, []);

  return { oneHitShieldRef, reset };
}
