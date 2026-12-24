import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

import { useLatestRef } from "@/hooks/useLatestRef";

import {
  BERSERKER_ARMOR_DURATION_MS,
  BERSERKER_ARMOR_MULTIPLIER,
  BERSERKER_FURY_MAX,
  BERSERKER_FURY_PER_HIT_DEALT,
  BERSERKER_FURY_PER_HIT_TAKEN,
  BERSERKER_TICK_MS,
  getFuryMultiplier,
} from "@/data/characters/samurion/berserker";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";
import { useEagerState } from "@/hooks/useEagerState";

type Props = {
  /** Samuel com a espada do Guts na mão. */
  enabled: boolean;
  setPlayer: React.Dispatch<React.SetStateAction<Player>>;
  isEndingRef: RefObject<boolean>;
  isMenuRef?: RefObject<boolean>;
  isPausedRef?: RefObject<boolean>;
  /** Lido pelo funil de dano que a Forma Vastolord já usa. */
  multiplierRef?: RefObject<number>;
  /** Recebe de uma vez todo o dano guardado quando a armadura abre. */
  onRelease: (damage: number) => void;
};

/**
 * Fúria e Armadura de Berserker (issue #385).
 *
 * A fúria sobe batendo e apanhando com a espada na mão e já rende dano e
 * armadura; cheia, fecha a armadura sozinha por 15s. Enquanto ela está fechada
 * `absorbDamage` segura cada pacote de dano (golpe, summon, veneno, fogo) e o
 * total cai inteiro quando ela abre.
 *
 * A duração corre em ticks que param com a batalha pausada. No fim da batalha
 * a armadura também para em vez de abrir: soltar o dano guardado depois da
 * vitória mataria quem já venceu.
 */
export function useBerserkerArmor({
  enabled,
  setPlayer,
  isEndingRef,
  isMenuRef,
  isPausedRef,
  multiplierRef,
  onRelease,
}: Props) {
  const [fury, setFury] = useState(0);
  const [active, setActive] = useState(false);
  const [remainingMs, setRemainingMs] = useEagerState(0);
  const furyRef = useRef(0);
  const activeRef = useRef(false);
  const remainingRef = useRef(0);
  const storedDamageRef = useRef(0);
  const enabledRef = useLatestRef(enabled);
  const onReleaseRef = useLatestRef(onRelease);

  const close = useCallback(() => {
    furyRef.current = 0;
    activeRef.current = false;
    remainingRef.current = 0;
    storedDamageRef.current = 0;
    setFury(0);
    setActive(false);
    setRemainingMs(0);
  }, [setRemainingMs]);

  /**
   * Fecha a armadura com a fúria em qualquer ponto. Já fechada, só renova o
   * tempo: o dano guardado continua à espera de quando ela abrir.
   */
  const activate = useCallback(() => {
    if (!enabledRef.current || isEndingRef.current) return;
    if (!activeRef.current) storedDamageRef.current = 0;
    activeRef.current = true;
    furyRef.current = BERSERKER_FURY_MAX;
    remainingRef.current = BERSERKER_ARMOR_DURATION_MS;
    setFury(BERSERKER_FURY_MAX);
    setRemainingMs(BERSERKER_ARMOR_DURATION_MS);
    setActive(true);
  }, [enabledRef, isEndingRef, setRemainingMs]);

  const gainFury = useCallback(
    (amount: number) => {
      if (!enabledRef.current || activeRef.current || isEndingRef.current)
        return;
      const next = Math.min(BERSERKER_FURY_MAX, furyRef.current + amount);
      furyRef.current = next;
      setFury(next);
      if (next >= BERSERKER_FURY_MAX) activate();
    },
    [activate, enabledRef, isEndingRef],
  );

  const onHitDealt = useCallback(
    () => gainFury(BERSERKER_FURY_PER_HIT_DEALT),
    [gainFury],
  );

  /**
   * Chamado por todo caminho que tira vida do jogador, antes de tirar.
   * Devolve true quando a armadura segurou o golpe.
   */
  const absorbDamage = useCallback(
    (damage: number): boolean => {
      if (damage <= 0) return false;
      if (activeRef.current) {
        storedDamageRef.current += damage;
        return true;
      }
      gainFury(BERSERKER_FURY_PER_HIT_TAKEN);
      return false;
    },
    [gainFury],
  );
  const absorbDamageRef = useLatestRef(absorbDamage);

  useEffect(() => {
    if (!active) return;
    setPlayer((p) => ({ ...p, movementSpeed: BERSERKER_ARMOR_MULTIPLIER }));
    const id = setGameInterval(() => {
      if (isEndingRef.current || isMenuRef?.current || isPausedRef?.current)
        return;
      remainingRef.current = Math.max(
        0,
        remainingRef.current - BERSERKER_TICK_MS,
      );
      setRemainingMs(remainingRef.current);
      if (remainingRef.current > 0) return;

      const stored = storedDamageRef.current;
      // Fecha antes de soltar: com a armadura ainda ligada o próprio dano
      // guardado seria absorvido de novo.
      close();
      if (stored > 0) onReleaseRef.current(stored);
    }, BERSERKER_TICK_MS);
    return () => {
      clearGameInterval(id);
      setPlayer((p) => ({ ...p, movementSpeed: 1 }));
    };
  }, [
    active,
    close,
    isEndingRef,
    isMenuRef,
    isPausedRef,
    onReleaseRef,
    setPlayer,
    setRemainingMs,
  ]);

  const multiplier = !enabled
    ? 1
    : active
      ? BERSERKER_ARMOR_MULTIPLIER
      : getFuryMultiplier(fury);

  useEffect(() => {
    if (!multiplierRef) return;
    multiplierRef.current = multiplier;
    return () => {
      multiplierRef.current = 1;
    };
  }, [multiplier, multiplierRef]);

  return {
    fury,
    active,
    remainingMs,
    multiplier,
    activate,
    onHitDealt,
    absorbDamageRef,
    reset: close,
  };
}
