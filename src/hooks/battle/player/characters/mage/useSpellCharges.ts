import { useCallback, useRef, useState } from "react";

import { applyCooldownReduction } from "@/gameRules/battle/cooldownReduction";
import { getSpellLevel } from "@/gameRules/battle/mage/spellLevel";
import {
  MAX_SPELL_LEVEL,
  SPELL_LEVEL_MS,
  type SpellLevel,
} from "@/data/characters/mage/spellLevels";

/** De quanto em quanto tempo as barrinhas redesenham. */
const RENDER_EVERY_MS = 90;

export type SpellCharge = {
  /** 0 a 3, com fração: quanto das três barrinhas está cheio. */
  progress: number;
  level: 0 | SpellLevel;
  /** Segundos até o nível 1; 0 quando já dá para usar. */
  remaining: number;
};

export type SpellCharges = {
  /** Carga desenhada (segue o último render). */
  read: (spellId: string) => SpellCharge;
  /** Nível exato agora, para quem vai lançar. */
  level: (spellId: string) => 0 | SpellLevel;
  /** Gasta toda a carga da magia. */
  spend: (spellId: string) => void;
  /** Avança o relógio; chamado pelo tick do motor, que já respeita a pausa. */
  tick: (ms: number) => void;
};

/**
 * Carga das magias (issue #723): cada uma acumula sozinha, até o nível 3, e
 * usar gasta tudo. O relógio é o tempo de batalha e a carga é a diferença para
 * o último uso, então o kit fora de uso continua carregando.
 *
 * Toda magia começa a luta no nível 1, para o mago não ficar parado nos
 * primeiros segundos.
 */
export function useSpellCharges(cooldownReduction: number): SpellCharges {
  const levelMs = applyCooldownReduction(SPELL_LEVEL_MS, cooldownReduction);
  const clockRef = useRef(0);
  const usedAtRef = useRef<Record<string, number>>({});
  const sinceRenderRef = useRef(0);
  const [clock, setClock] = useState(0);

  const chargedAt = useCallback(
    (spellId: string, now: number) =>
      now - (usedAtRef.current[spellId] ?? -levelMs),
    [levelMs],
  );

  const level = useCallback(
    (spellId: string) =>
      getSpellLevel(chargedAt(spellId, clockRef.current), levelMs),
    [chargedAt, levelMs],
  );

  const read = useCallback(
    (spellId: string): SpellCharge => {
      const charged = Math.max(0, chargedAt(spellId, clock));
      return {
        progress: Math.min(MAX_SPELL_LEVEL, charged / levelMs),
        level: getSpellLevel(charged, levelMs),
        remaining: Math.max(0, levelMs - charged) / 1000,
      };
    },
    [chargedAt, clock, levelMs],
  );

  const spend = useCallback((spellId: string) => {
    usedAtRef.current = { ...usedAtRef.current, [spellId]: clockRef.current };
    setClock(clockRef.current);
  }, []);

  const tick = useCallback((ms: number) => {
    clockRef.current += ms;
    sinceRenderRef.current += ms;
    if (sinceRenderRef.current < RENDER_EVERY_MS) return;
    sinceRenderRef.current = 0;
    setClock(clockRef.current);
  }, []);

  return { read, level, spend, tick };
}
