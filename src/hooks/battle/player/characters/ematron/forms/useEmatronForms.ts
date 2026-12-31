import { useCallback, useEffect, useRef } from "react";

import { useSkillGuard } from "@/hooks/battle/player/characters/skillGuard/useSkillGuard";
import { useLaricellCooldown } from "@/hooks/battle/player/characters/laricell/useLaricellCooldown";
import { useLatestRef } from "@/hooks/useLatestRef";
import {
  KaiokenConstants,
  SsjConstants,
} from "@/data/characters/ematron/forms";
import { ONE_HUNDRED_MS } from "@/data/ms";
import {
  getFormSpeed,
  getMaxSsjStage,
  getNextSsjStage,
  NO_EMATRON_FORMS,
} from "@/gameRules/battle/characters/ematron/forms";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";
import type { EmatronFormsApi, Props } from "./types";

const TICK_MS = ONE_HUNDRED_MS;

/**
 * Super Saiyajin (progressivo por nível, #936) e Kaioken (#937) do Ematron.
 * Cada ativação de SSJ consome 100% do Ki e avança 1 estágio (SSJ1 → SSJ2 →
 * SSJ3 → SSJ4 → Instinto Superior), mantendo a forma até o fim da batalha.
 */
export function useEmatronForms({
  forms,
  setForms,
  player,
  setPlayer,
  level,
  battleManaRef,
  freezeActionsUntilRef,
  isPausedRef,
  battleEndedRef,
  disabledRef,
  cooldownReduction,
  playSound,
  onUsed,
}: Props): EmatronFormsApi {
  const toggledAtRef = useRef(0);
  const onUsedRef = useLatestRef(onUsed);
  const playSoundRef = useLatestRef(playSound);
  const formsRef = useLatestRef(forms);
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

  const { ssj, ssjStage, kaioken } = forms;
  const maxSsjStage = getMaxSsjStage(level);
  const nextSsjStage = getNextSsjStage(ssjStage, level);
  const mana = battleManaRef.current;
  const hasFullKi =
    mana !== null && mana.playerMaxMana > 0 && mana.playerMana >= mana.playerMaxMana;

  const ssjPress = useCallback(() => {
    if (!usableRef.current || !isReady()) return;
    const next = getNextSsjStage(formsRef.current.ssjStage, level);
    if (!next) return;
    const currentMana = battleManaRef.current;
    if (
      !currentMana ||
      currentMana.playerMaxMana <= 0 ||
      currentMana.playerMana < currentMana.playerMaxMana
    ) {
      return;
    }
    if (!currentMana.consumeMana(currentMana.playerMana)) return;

    setForms((previous) => ({
      ...previous,
      ssj: true,
      ssjStage: next,
    }));
    freezeActionsUntilRef.current = Math.max(
      freezeActionsUntilRef.current,
      Date.now() + SsjConstants.RELEASE_LOCK_MS,
    );
    playSoundRef.current("chargeAttack");
    onUsedRef.current();
    arm(SsjConstants.COOLDOWN_MS);
  }, [
    arm,
    battleManaRef,
    formsRef,
    freezeActionsUntilRef,
    isReady,
    level,
    onUsedRef,
    playSoundRef,
    setForms,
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
        setForms(NO_EMATRON_FORMS);
      }
    }, TICK_MS);
    return () => clearGameInterval(id);
  }, [isAnyActive, battleEndedRef, setForms]);

  const speed = getFormSpeed(forms);
  useEffect(() => {
    if (speed === 1) return;
    setPlayer((p) => ({ ...p, formSpeed: speed }));
    return () => setPlayer((p) => ({ ...p, formSpeed: 1 }));
  }, [speed, setPlayer]);

  return {
    forms,
    ssjPress,
    ssjUsable: usable && nextSsjStage !== null && hasFullKi && remaining <= 0,
    ssjRemaining: remaining,
    nextSsjStage,
    maxSsjStage,
    kaiokenPress,
    kaiokenUsable: usable,
  };
}
