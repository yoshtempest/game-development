import { useRef, useState } from "react";

import {
  GUTS_POSE_MS,
  GutsConstants as C,
} from "@/data/characters/samurion/guts";
import { DOMAIN_SHATTER_MS } from "@/data/characters/domainExpansions";
import type { GutsEnemy } from "@/gameRules/battle/characters/samurion/gutsSkills";
import type { GutsSkillsProps } from "./types";

type Props = Pick<
  GutsSkillsProps,
  | "npcMindRef"
  | "summonsConfusedUntilRef"
  | "summonsBleedUntilRef"
  | "applyNpcBleed"
  | "activateBerserker"
  | "playSound"
>;

type Phase = "closed" | "open" | "shattering";

/**
 * Domínio do modo Guts: enquanto está aberto, renova sangramento e confusão em
 * todo inimigo, e fecha a Armadura de Berserker assim que a abertura termina.
 * Não tem timer próprio: anda pelo tick do `useGutsSkills`, que já para com a
 * batalha pausada.
 */
export function useGutsDomain({
  npcMindRef,
  summonsConfusedUntilRef,
  summonsBleedUntilRef,
  applyNpcBleed,
  activateBerserker,
  playSound,
}: Props) {
  const [phase, setPhase] = useState<Phase>("closed");
  const phaseRef = useRef<Phase>("closed");
  const ageRef = useRef(0);

  function enter(next: Phase) {
    if (phaseRef.current === next) return;
    phaseRef.current = next;
    ageRef.current = 0;
    setPhase(next);
  }

  function afflict(enemies: readonly GutsEnemy[]) {
    const until = Date.now() + C.STATUS_GRACE_MS;
    summonsConfusedUntilRef.current = until;
    for (const { id } of enemies) {
      if (id === "main") {
        npcMindRef.current = { until, kind: "confuse" };
        applyNpcBleed(C.STATUS_GRACE_MS);
        continue;
      }
      const bleeding = summonsBleedUntilRef.current;
      bleeding[id] = Math.max(bleeding[id] ?? 0, until);
    }
  }

  function tick(enemies: readonly GutsEnemy[]) {
    if (phaseRef.current === "closed") return;
    const before = ageRef.current;
    ageRef.current += C.TICK_MS;

    if (phaseRef.current === "shattering") {
      if (ageRef.current >= DOMAIN_SHATTER_MS) enter("closed");
      return;
    }

    afflict(enemies);
    // Pela idade do domínio e não pela pose: apanhar durante a abertura não
    // pode tirar a armadura de quem já pagou a barra inteira.
    const opened = GUTS_POSE_MS.gutsOpeningDomain;
    if (before < opened && ageRef.current >= opened) activateBerserker();
    if (ageRef.current < C.DOMAIN_MS) return;

    if (enemies.length === 0) {
      enter("closed");
      return;
    }
    playSound("domainBreak");
    enter("shattering");
  }

  return {
    active: phase !== "closed",
    shattering: phase === "shattering",
    isClosed: () => phaseRef.current === "closed",
    open: () => {
      enter("open");
      playSound("domainInitiate");
    },
    close: () => enter("closed"),
    tick,
  };
}
