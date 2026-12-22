import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_YVEL_WEAPON,
  rollNextYvelWeapon,
  type YvelWeapon,
} from "@/data/characters/yvel/yvelWeapons";
import { useWorldFreezeAllowedRef } from "@/hooks/battle/utilities/useWorldFreezeAllowed";
import { applyHitstop } from "@/gameRules/battle/time";

export const YVEL_WEAPON_SWITCH_DURATION_MS = 600;

type Props = {
  character: CharacterId;
  isEndingRef?: React.RefObject<boolean>;
  timeRef: React.RefObject<TimeEffect[]>;
  /** Arma do inimigo atual, copiada quando o Yvel está desarmado. */
  copyableWeapon?: YvelWeapon;
};

/**
 * Mecânica única do Yvel (Yvel): botão extra que congela a batalha por um
 * instante e troca aleatoriamente para outra arma (nunca a atual, e nunca
 * withBow/arms/withNothing). A troca altera as sprites do personagem.
 */
export function useYvelWeaponSwitch({
  character,
  isEndingRef,
  timeRef,
  copyableWeapon,
}: Props) {
  const [weapon, setWeapon] = useState<YvelWeapon | null>(DEFAULT_YVEL_WEAPON);
  const freezeAllowedRef = useWorldFreezeAllowedRef();
  const switchingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const available = character === "yvel";

  /** true quando a troca realmente aconteceu (o chamador decide recompensa). */
  const switchWeapon = useCallback((): boolean => {
    if (!available) return false;
    if (isEndingRef?.current) return false;
    if (switchingRef.current) return false;

    switchingRef.current = true;
    if (freezeAllowedRef.current) {
      timeRef.current = applyHitstop(
        timeRef.current,
        YVEL_WEAPON_SWITCH_DURATION_MS,
      );
    }

    // De mãos vazias ele copia a arma do inimigo; armado, forja outra.
    const copied = weapon === null ? copyableWeapon : undefined;
    setWeapon(copied ?? rollNextYvelWeapon(weapon));

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      switchingRef.current = false;
      timerRef.current = null;
    }, YVEL_WEAPON_SWITCH_DURATION_MS);
    return true;
  }, [
    available,
    copyableWeapon,
    freezeAllowedRef,
    isEndingRef,
    timeRef,
    weapon,
  ]);

  /**
   * Equipa uma arma escolhida (o arsenal do Unlimited Blade Works). Sem
   * hitstop: a batalha já está pausada enquanto o seletor está aberto.
   *
   * @returns true quando a arma mudou.
   */
  const equipWeapon = useCallback(
    (next: YvelWeapon): boolean => {
      if (!available) return false;
      if (isEndingRef?.current) return false;
      if (next === weapon) return false;
      setWeapon(next);
      return true;
    },
    [available, isEndingRef, weapon],
  );

  /** Solta a arma da mão (arremesso): o Yvel fica de mãos vazias. */
  const dropWeapon = useCallback(() => setWeapon(null), []);

  useEffect(() => {
    if (available) {
      setWeapon(DEFAULT_YVEL_WEAPON);
    }
  }, [available]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, []);

  return {
    weapon: available ? (weapon ?? undefined) : undefined,
    switching: switchingRef.current,
    switchWeapon,
    equipWeapon,
    dropWeapon,
  };
}
