import { useCallback, useEffect, useRef } from "react";

import { useSkillGuard } from "@/hooks/battle/player/characters/skillGuard/useSkillGuard";
import { useLaricellCooldown } from "@/hooks/battle/player/characters/laricell/useLaricellCooldown";
import { useEagerState } from "@/hooks/useEagerState";
import { useLatestRef } from "@/hooks/useLatestRef";
import {
  KaiokenConstants,
  SsjConstants,
} from "@/data/characters/ematron/forms";
import { ONE_HUNDRED_MS } from "@/data/ms";
import {
  getFormSpeed,
  NO_EMATRON_FORMS,
} from "@/gameRules/battle/characters/ematron/forms";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";
import type { EmatronFormsApi, Props } from "./types";

const TICK_MS = ONE_HUNDRED_MS;

/**
 * Super Saiyajin e Kaioken do Ematron (#247). O hook só liga, desliga e conta
 * o tempo: dano e armadura saem de `forms` no funil que já existe
 * (`useBattlePresentation` e `useBattleSystem`), e o Ki, do `useEmatronKi`.
 */
export function useEmatronForms({
  forms,
  setForms,
  player,
  setPlayer,
  freezeActionsUntilRef,
  isPausedRef,
  battleEndedRef,
  disabledRef,
  cooldownReduction,
  playSound,
  onUsed,
}: Props): EmatronFormsApi {
  const ssjLeftRef = useRef(0);
  const toggledAtRef = useRef(0);
  const [ssjActiveSeconds, setSsjActiveSeconds] = useEagerState(0);
  const onUsedRef = useLatestRef(onUsed);
  const playSoundRef = useLatestRef(playSound);
  const { arm, isReady, remaining } = useLaricellCooldown({
    isPausedRef,
    cooldownReduction,
  });
  const { usable, usableRef } = useSkillGuard({
    player,
    character: "ematron",
    freezeActionsUntilRef,
    disabledRef,
    isPausedRef,
    battleEndedRef,
  });

  const { ssj, kaioken } = forms;

  const ssjPress = useCallback(() => {
    if (!usableRef.current || ssjLeftRef.current > 0 || !isReady()) return;
    ssjLeftRef.current = SsjConstants.DURATION_MS;
    setSsjActiveSeconds(SsjConstants.DURATION_MS / 1000);
    setForms((previous) => ({ ...previous, ssj: true }));
    freezeActionsUntilRef.current = Math.max(
      freezeActionsUntilRef.current,
      Date.now() + SsjConstants.RELEASE_LOCK_MS,
    );
    playSoundRef.current("chargeAttack");
    onUsedRef.current();
    arm(SsjConstants.COOLDOWN_MS);
  }, [
    arm,
    freezeActionsUntilRef,
    isReady,
    onUsedRef,
    playSoundRef,
    setForms,
    setSsjActiveSeconds,
    usableRef,
  ]);

  const kaiokenPress = useCallback(() => {
    if (!usableRef.current) return;
    const now = Date.now();
    if (now - toggledAtRef.current < KaiokenConstants.TOGGLE_COOLDOWN_MS) {
      return;
    }
    toggledAtRef.current = now;
    setForms((previous) => ({ ...previous, kaioken: !previous.kaioken }));
    if (!kaioken) playSoundRef.current("chargeAttack");
  }, [kaioken, playSoundRef, setForms, usableRef]);

  const isAnyActive = ssj || kaioken;
  useEffect(() => {
    if (!isAnyActive) return;
    const id = setGameInterval(() => {
      if (battleEndedRef.current) {
        ssjLeftRef.current = 0;
        setSsjActiveSeconds(0);
        setForms(NO_EMATRON_FORMS);
        return;
      }
      if (isPausedRef.current || ssjLeftRef.current <= 0) return;
      ssjLeftRef.current = Math.max(0, ssjLeftRef.current - TICK_MS);
      setSsjActiveSeconds(Math.ceil(ssjLeftRef.current / 1000));
      if (ssjLeftRef.current === 0) {
        setForms((previous) => ({ ...previous, ssj: false }));
      }
    }, TICK_MS);
    return () => clearGameInterval(id);
  }, [isAnyActive, battleEndedRef, isPausedRef, setForms, setSsjActiveSeconds]);

  const speed = getFormSpeed(forms);
  useEffect(() => {
    if (speed === 1) return;
    setPlayer((p) => ({ ...p, formSpeed: speed }));
    return () => setPlayer((p) => ({ ...p, formSpeed: 1 }));
  }, [speed, setPlayer]);

  return {
    forms,
    ssjPress,
    ssjUsable: usable && !ssj && remaining <= 0,
    ssjRemaining: ssj ? 0 : remaining,
    ssjActiveSeconds,
    kaiokenPress,
    kaiokenUsable: usable,
  };
}
