import { useCallback, useRef, useState } from "react";
import type { Dispatch, RefObject, SetStateAction } from "react";

import { useLatestRef } from "@/hooks/useLatestRef";
import { useLaricellCooldown } from "./useLaricellCooldown";
import { LaricellSmokeConstants } from "@/data/characters/laricell/laricell";
import type { PausableTimers } from "@/hooks/battle/utilities/pausableTimers/types";
import type { NpcBlind } from "@/utils/types/battle/npcControl";
import type {
  LaricellAbilityButton,
  LaricellAbilityDeps,
  LaricellSmokeBomb,
} from "./types";

type Props = LaricellAbilityDeps & {
  setPlayer: Dispatch<SetStateAction<Player>>;
  npcBlindRef: RefObject<NpcBlind | null>;
  timers: PausableTimers;
};

/**
 * A3 — Bomba de Fumaça (#716). Coreografia: `preThrow` → `throw` → idle. A
 * granada sai da mão no `throw`, cai nos pés do inimigo e abre a nuvem; quem
 * estiver dentro dela erra parte dos golpes (`rollBlindMiss`, consultado pela
 * IA do NPC e dos summons).
 *
 * O alvo é fixado no arremesso, então dá para escapar da nuvem andando. Como
 * na Parede de Gelo, o fim é por timer pausável (`until` infinito), para o
 * menu aberto não consumir a cegueira.
 */
export function useSmokeBomb({
  player,
  setPlayer,
  npc,
  usableRef,
  isPausedRef,
  cooldownReduction,
  playSound,
  onUsed,
  npcBlindRef,
  timers,
}: Props): LaricellAbilityButton & {
  bomb: LaricellSmokeBomb | null;
  smoke: { x: number; y: number } | null;
} {
  const [bomb, setBomb] = useState<LaricellSmokeBomb | null>(null);
  const [smoke, setSmoke] = useState<{ x: number; y: number } | null>(null);
  const idRef = useRef(0);
  const playerRef = useLatestRef(player);
  const npcRef = useLatestRef(npc);
  const { arm, isReady, remaining } = useLaricellCooldown({
    isPausedRef,
    cooldownReduction,
  });

  const press = useCallback(() => {
    if (!usableRef.current || !isReady()) return;
    const {
      PRE_THROW_MS,
      RELEASE_MS,
      FLIGHT_MS,
      DURATION_MS,
      COOLDOWN_MS,
      RADIUS_PX,
      MISS_CHANCE,
    } = LaricellSmokeConstants;

    // Um golpe recebido no meio troca o estado: a pose só avança se ainda for
    // a da habilidade.
    const advancePose = (from: PlayerState, to: PlayerState) =>
      setPlayer((p) => (p.state === from ? { ...p, state: to } : p));

    const snapshot = (phase: LaricellSmokeBomb["phase"]): LaricellSmokeBomb => {
      const p = playerRef.current;
      return {
        id: idRef.current,
        phase,
        x: p.x,
        y: p.y,
        facing: p.battleDirection === "left" ? "left" : "right",
        targetX: npcRef.current.x,
        targetY: p.groundY,
      };
    };

    idRef.current += 1;
    setPlayer((p) => ({ ...p, state: "preThrowBomb" }));
    setBomb(snapshot("preThrow"));
    onUsed();
    arm(COOLDOWN_MS);

    timers.schedule(() => {
      advancePose("preThrowBomb", "throwBomb");
      setBomb(snapshot("throw"));
    }, PRE_THROW_MS);

    timers.schedule(() => {
      const thrown = snapshot("flying");
      setBomb(thrown);
      playSound("whooshWind");

      timers.schedule(() => {
        advancePose("throwBomb", "idle");
        setBomb(null);
        const blind: NpcBlind = {
          x: thrown.targetX,
          radius: RADIUS_PX,
          until: Number.POSITIVE_INFINITY,
          missChance: MISS_CHANCE,
        };
        npcBlindRef.current = blind;
        setSmoke({ x: thrown.targetX, y: thrown.targetY });
        playSound("explosion");

        timers.schedule(() => {
          if (npcBlindRef.current !== blind) return;
          npcBlindRef.current = null;
          setSmoke(null);
        }, DURATION_MS);
      }, FLIGHT_MS);
    }, PRE_THROW_MS + RELEASE_MS);
  }, [
    arm,
    isReady,
    npcBlindRef,
    npcRef,
    onUsed,
    playSound,
    playerRef,
    setPlayer,
    timers,
    usableRef,
  ]);

  return { press, usable: remaining <= 0, remaining, bomb, smoke };
}
