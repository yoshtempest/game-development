import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
  type SetStateAction,
} from "react";

import { useLatestRef } from "@/hooks/useLatestRef";
import {
  guardNpcHit,
  hasPhoenixEgg,
  PHOENIX_EGG_HP_RATIO,
  PHOENIX_EGG_MS,
  PHOENIX_REBIRTH_HP_RATIO,
} from "@/gameRules/battle/npc/npcGuard";
import type { NpcTrait } from "@/utils/types/npc/npc";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";

const EGG_TICK_MS = 100;

type Props = {
  npcType: string;
  npcPhase: number;
  isAlfa: boolean;
  trait?: NpcTrait;
  npcX: number;
  npcY: number;
  npcMaxHp: number;
  npcHPRef: RefObject<number>;
  setRawNpcHP: (hp: SetStateAction<number>) => void;
  spawnDamageRef: RefObject<
    (value: number, x: number, y: number, type: DamageType) => void
  >;
  npcStaggerRef: RefObject<number>;
  isPausedRef?: RefObject<boolean>;
  /** Duelo: quem está ali é o oponente, sem regra de NPC nenhuma. */
  disabled: boolean;
};

/**
 * Dono da vida do NPC: aplica as regras de `npcGuard` sobre todo dano.
 *
 * Só atualização por função passa por elas. Valor direto é decisão do jogo
 * (execute, sincronia do co-op, troca de fase, rewind) e entra como veio.
 */
export function useNpcVitality({
  npcType,
  npcPhase,
  isAlfa,
  trait,
  npcX,
  npcY,
  npcMaxHp,
  npcHPRef,
  setRawNpcHP,
  spawnDamageRef,
  npcStaggerRef,
  isPausedRef,
  disabled,
}: Props) {
  const [isEgg, setIsEgg] = useState(false);
  const eggRef = useRef({ active: false, used: false, leftMs: 0 });
  const lastParryRef = useRef(0);
  const contextRef = useLatestRef({ trait, npcX, npcY, npcMaxHp });

  const closeEgg = useCallback(() => {
    eggRef.current = { ...eggRef.current, active: false };
    setIsEgg(false);
  }, []);

  const setNpcHP = useCallback(
    (action: SetStateAction<number>) => {
      const before = npcHPRef.current;
      if (disabled || typeof action !== "function") {
        // Batalha recomeçada: a passiva volta a valer.
        if (action === contextRef.current.npcMaxHp) eggRef.current.used = false;
        if (typeof action === "number") closeEgg();
        setRawNpcHP(action);
        return;
      }

      const next = action(before);
      if (next >= before) {
        setRawNpcHP(next);
        return;
      }

      // trueVandinha na 1ª fase é imune, exceto à queda a 0 que abre a cutscene.
      if (npcType === "trueVandinha" && npcPhase === 1 && next !== 0) return;

      const context = contextRef.current;
      const now = Date.now();
      const { taken, reaction } = guardNpcHit({
        npcType,
        trait: context.trait,
        isEgg: eggRef.current.active,
        lastParryAt: lastParryRef.current,
        now,
        random: Math.random,
      });
      if (reaction === "parry") lastParryRef.current = now;
      if (reaction) {
        spawnDamageRef.current(0, context.npcX, context.npcY, reaction);
      }
      const hp = taken === 1 ? next : before - (before - next) * taken;

      if (hp <= 0 && hasPhoenixEgg(npcType, isAlfa) && !eggRef.current.used) {
        eggRef.current = { active: true, used: true, leftMs: PHOENIX_EGG_MS };
        setIsEgg(true);
        setRawNpcHP(Math.ceil(context.npcMaxHp * PHOENIX_EGG_HP_RATIO));
        return;
      }
      setRawNpcHP(hp);
    },
    [
      closeEgg,
      contextRef,
      disabled,
      isAlfa,
      npcHPRef,
      npcPhase,
      npcType,
      setRawNpcHP,
      spawnDamageRef,
    ],
  );

  // O ovo não age. Se ninguém o quebrar a tempo, o NPC renasce.
  useEffect(() => {
    if (!isEgg) return;
    const id = setGameInterval(() => {
      npcStaggerRef.current = Math.max(
        npcStaggerRef.current,
        Date.now() + EGG_TICK_MS * 3,
      );
      if (isPausedRef?.current || npcHPRef.current <= 0) return;
      eggRef.current.leftMs -= EGG_TICK_MS;
      if (eggRef.current.leftMs > 0) return;
      closeEgg();
      setRawNpcHP(
        Math.ceil(contextRef.current.npcMaxHp * PHOENIX_REBIRTH_HP_RATIO),
      );
    }, EGG_TICK_MS);
    return () => clearGameInterval(id);
  }, [
    isEgg,
    closeEgg,
    contextRef,
    isPausedRef,
    npcHPRef,
    npcStaggerRef,
    setRawNpcHP,
  ]);

  return { setNpcHP, isEgg };
}
