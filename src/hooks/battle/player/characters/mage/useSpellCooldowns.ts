import { useCallback, useRef, useState } from "react";

import { applyCooldownReduction } from "@/gameRules/battle/cooldownReduction";
import { MAGE_SPELL_COOLDOWN_MS } from "@/data/characters/mage/spells";
import { useLatestRef } from "@/hooks/useLatestRef";

export type SpellCooldowns = {
  /** Segundos restantes da magia. */
  remaining: (spellId: string) => number;
  isReady: (spellId: string) => boolean;
  arm: (spellId: string) => void;
  /** Avança todas; chamado pelo tick do motor, que já respeita a pausa. */
  tick: (ms: number) => void;
};

/**
 * Recarga de cada magia, por id: trocar de elemento não zera nem rouba a
 * recarga de outra. Conta em tempo de batalha, não em relógio.
 */
export function useSpellCooldowns(cooldownReduction: number): SpellCooldowns {
  const leftRef = useRef<Record<string, number>>({});
  const [left, setLeft] = useState<Record<string, number>>({});
  const reductionRef = useLatestRef(cooldownReduction);

  const arm = useCallback(
    (spellId: string) => {
      const ms = applyCooldownReduction(
        MAGE_SPELL_COOLDOWN_MS,
        reductionRef.current,
      );
      leftRef.current = { ...leftRef.current, [spellId]: ms };
      setLeft(leftRef.current);
    },
    [reductionRef],
  );

  const tick = useCallback((ms: number) => {
    const entries = Object.entries(leftRef.current);
    if (entries.length === 0) return;
    leftRef.current = Object.fromEntries(
      entries
        .map(([id, value]) => [id, value - ms] as const)
        .filter(([, value]) => value > 0),
    );
    setLeft(leftRef.current);
  }, []);

  const isReady = useCallback(
    (spellId: string) => (leftRef.current[spellId] ?? 0) <= 0,
    [],
  );

  const remaining = useCallback(
    (spellId: string) => (left[spellId] ?? 0) / 1000,
    [left],
  );

  return { remaining, isReady, arm, tick };
}
