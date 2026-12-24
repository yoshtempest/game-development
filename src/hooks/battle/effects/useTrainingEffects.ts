import { useEffect } from "react";
import type { RefObject } from "react";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";

type Props = {
  training: boolean | undefined;
  isPausedRef: RefObject<boolean>;
  npcMaxHp: number;
  setNpcHP: React.Dispatch<React.SetStateAction<number>>;
};

export function useTrainingEffects({
  training,
  isPausedRef,
  npcMaxHp,
  setNpcHP,
}: Props) {
  useEffect(() => {
    if (!training) return;
    const id = setGameInterval(() => {
      if (isPausedRef.current) return;
      setNpcHP((hp) => {
        const next = hp + npcMaxHp * 0.5;
        return next > npcMaxHp ? npcMaxHp : next;
      });
    }, 1000);
    return () => clearGameInterval(id);
  }, [training, npcMaxHp, setNpcHP, isPausedRef]);
}
