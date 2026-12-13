import { useEffect, useRef, useState } from "react";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";

/** Duração do flash + sparkles quando a habilidade volta a ficar pronta. */
export const READY_FLASH_MS = 300;

type Options = {
  /** Só botões com cooldown de relógio (`type="standard"`). */
  active: boolean;
  /** O botão está liberado para uso (cooldown e demais gates vencidos). */
  ready: boolean;
  /** Segundos restantes de cooldown, como vêm da cena de batalha. */
  remaining: number;
};

/**
 * Acompanha o cooldown de um botão de habilidade para alimentar o overlay que
 * escorre em fatias e o flash de "pronto".
 *
 * O total do cooldown não vem por prop: cada botão só recebe o `remaining`
 * atual, então guardamos o maior valor visto durante a recarga. Com ele a
 * fração `remaining / total` anda de 1 até 0 junto com o relógio real — inclusive
 * quando a pausa de batalha congela o `remaining` — e o último pedaço do overlay
 * termina exatamente quando o botão volta a ficar usável.
 */
export function useCooldownReturn({ active, ready, remaining }: Options) {
  const { playSound } = useSoundEffects();
  const totalRef = useRef(0);
  const wasCoolingRef = useRef(false);
  const [flash, setFlash] = useState(false);

  const cooling = active && remaining > 0;

  // Ajuste durante o render (e não em effect) para o overlay já nascer com a
  // fração certa no primeiro frame da recarga, sem um tick de atraso.
  if (cooling) {
    wasCoolingRef.current = true;
    if (remaining > totalRef.current) totalRef.current = remaining;
  }

  useEffect(() => {
    if (!ready) return;
    if (!wasCoolingRef.current) return;
    wasCoolingRef.current = false;
    totalRef.current = 0;
    // O aviso sonoro acompanha o flash: o botão voltou a ficar usável agora,
    // então o jogador não precisa estar olhando para a barra.
    playSound("abilityAble");
    setFlash(true);
    const id = window.setTimeout(() => setFlash(false), READY_FLASH_MS);
    return () => window.clearTimeout(id);
  }, [ready, playSound]);

  // Recomeço de cooldown antes do flash terminar: corta a animação para ela não
  // ficar presa ligada até a próxima recarga.
  useEffect(() => {
    if (ready) return;
    setFlash(false);
  }, [ready]);

  const total = totalRef.current;
  const progress =
    cooling && total > 0 ? Math.min(1, Math.max(0, remaining / total)) : 0;

  return { cooling, progress, flash };
}
