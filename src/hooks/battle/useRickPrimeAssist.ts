import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import type { CharacterId } from "@/data/characters/list";
import { useToast } from "@/contexts/ToastContext";
import {
  RICK_PRIME_ASSIST_CHANCE,
  RICK_PRIME_ASSIST_ROOT_MS,
  canRickPrimeAssist,
  getRickPrimeTaunt,
} from "@/gameRules/battle/rickPrimeAssist";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";
import { npcPath } from "@/utils/paths";

type Props = {
  npcType: string;
  playerCharacter: CharacterId;
  npcRootedUntilRef: RefObject<number>;
  isPausedRef: RefObject<boolean>;
  battleEndedRef: RefObject<boolean>;
  playSound: (sound: SoundId) => void;
};

const CHECK_INTERVAL_MS = 10_000;

/**
 * Aparição aleatória do Rick Prime nas batalhas contra o Conselho dos Vilões (#930):
 * - Só aparece se o jogador NÃO estiver usando Babidi.
 * - Joga uma bombinha que prende o inimigo (`npcRootedUntilRef`), zoa o vilão
 *   com uma frase própria e deixa o conselho irritado.
 */
export function useRickPrimeAssist({
  npcType,
  playerCharacter,
  npcRootedUntilRef,
  isPausedRef,
  battleEndedRef,
  playSound,
}: Props) {
  const { showToast } = useToast();
  const triggeredRef = useRef(false);
  const councilTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const eligible = canRickPrimeAssist(npcType, playerCharacter);

  useEffect(() => {
    triggeredRef.current = false;
  }, [npcType, playerCharacter]);

  useEffect(() => {
    if (!eligible) return;

    const id = setGameInterval(() => {
      if (triggeredRef.current) return;
      if (isPausedRef.current || battleEndedRef.current) return;
      if (Math.random() >= RICK_PRIME_ASSIST_CHANCE) return;

      const taunt = getRickPrimeTaunt(npcType);
      if (!taunt) return;

      triggeredRef.current = true;
      playSound("explosion");
      npcRootedUntilRef.current = Math.max(
        npcRootedUntilRef.current,
        Date.now() + RICK_PRIME_ASSIST_ROOT_MS,
      );

      showToast({
        icon: npcPath("/rickPrime/right.webp"),
        text: taunt,
        duration: 4500,
      });

      councilTimerRef.current = setTimeout(() => {
        showToast({
          icon: npcPath("/system/right.webp"),
          text: "O Conselho dos Vilões ficou irritado com a interferência do Rick Prime!",
          duration: 3500,
        });
      }, 2200);
    }, CHECK_INTERVAL_MS);

    return () => {
      clearGameInterval(id);
      if (councilTimerRef.current) {
        clearTimeout(councilTimerRef.current);
        councilTimerRef.current = null;
      }
    };
  }, [
    eligible,
    npcType,
    npcRootedUntilRef,
    isPausedRef,
    battleEndedRef,
    playSound,
    showToast,
  ]);
}
