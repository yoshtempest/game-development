import { useEffect } from "react";

import { usePlayerActions } from "@/contexts/PlayerContext";
import { useLatestRef } from "@/hooks/useLatestRef";

/** Tempo sem tocar em nada até o personagem começar a esperar (issue #663). */
const IDLE_MS = 10_000;

type Params = {
  emote: ExploreEmote | undefined;
  /** Diálogo aberto ou menu na frente: ler não é ficar parado. */
  isBusy: boolean;
};

/**
 * Põe o personagem na pose de espera depois de um tempo sem interação e o tira
 * dela no primeiro toque. Sentado continua sentado: foi escolha do jogador.
 */
export function useIdleEmote({ emote, isBusy }: Params) {
  const { setEmote } = usePlayerActions();
  const emoteRef = useLatestRef(emote);

  useEffect(() => {
    if (isBusy) return;

    let timer: ReturnType<typeof setTimeout>;
    const restart = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!emoteRef.current) setEmote("waiting");
      }, IDLE_MS);
    };
    const handleInput = () => {
      if (emoteRef.current === "waiting") setEmote(null);
      restart();
    };

    restart();
    window.addEventListener("keydown", handleInput);
    window.addEventListener("pointerdown", handleInput);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleInput);
      window.removeEventListener("pointerdown", handleInput);
    };
  }, [isBusy, emoteRef, setEmote]);
}
