import type { DashRefs } from "./types";
import { useEffect, useRef } from "react";
import { DASH_THRESHOLD, DASH_COOLDOWN } from "@/data/cooldowns";
import { DASH_DURATION, DASH_INTERVAL } from "@/gameRules/movement/constants";
import { getSkillTree } from "@/data/passiveSkills";
import { hasRequiredLevel } from "@/gameRules/player/abilityUnlock";
import { useIsPvpBattle } from "@/hooks/battle/useIsPvpBattle";

export function useDashDetection(refs: DashRefs) {
  const isPvp = useIsPvpBattle();
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    },
    [],
  );

  function canDash(): boolean {
    const character = refs.playerRef.current.character;
    const level = refs.progressRef.current[character]?.level ?? 1;
    const skill = getSkillTree(character).skills.find((s) => s.id === "dash");
    return skill ? hasRequiredLevel(level, skill.levelRequired, isPvp) : false;
  }

  /** Dash direto, sem os dois toques. Devolve se ele saiu. */
  function dashNow(
    dir: "left" | "right",
    startMoveRef: React.RefObject<() => void>,
  ): boolean {
    const now = Date.now();
    if (now - refs.lastDashTimeRef.current <= DASH_COOLDOWN) return false;
    if (!canDash()) return false;

    refs.dashRef.current(dir);
    refs.lastDashTimeRef.current = now;

    // O dash encerra o passo. No teclado a repetição da tecla o retoma; no
    // toque não há repetição, e o personagem parava com o joystick inclinado.
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      const heldRef = dir === "left" ? refs.isLeftHeldRef : refs.isRightHeldRef;
      if (heldRef.current) startMoveRef.current();
    }, DASH_DURATION + DASH_INTERVAL);
    return true;
  }

  const tryDashRef = useRef<
    (
      dir: "left" | "right",
      startMoveRef: React.RefObject<() => void>,
    ) => boolean
  >(() => false);
  tryDashRef.current = (dir, startMoveRef) => {
    const now = Date.now();
    const lastPressRef =
      dir === "left" ? refs.lastLeftPressRef : refs.lastRightPressRef;
    const lastPressTime = lastPressRef.current;

    if (now - lastPressTime < DASH_THRESHOLD && dashNow(dir, startMoveRef)) {
      lastPressRef.current = 0;
      return true;
    }

    startMoveRef.current?.();
    lastPressRef.current = now;
    return false;
  };

  return { tryDashRef, dashNow, canDash };
}
