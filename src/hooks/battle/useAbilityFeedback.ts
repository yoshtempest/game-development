import { useCallback, useRef } from "react";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { useToast } from "@/contexts/ToastContext";
import { npcPath } from "@/utils/paths";

/**
 * Janela mínima entre duas recusas. Segurar a tecla ou martelar o botão
 * reiniciaria o som e empilharia toasts idênticos; 350ms deixa o feedback
 * perceptível sem virar metralhadora.
 */
const FEEDBACK_THROTTLE_MS = 350;

/** Reaproveita o rosto do Sistema — a mesma voz das mensagens de batalha. */
const ABILITY_TOAST_ICON = npcPath("/system/default.webp");

/**
 * Feedback de tentativa de uso de uma habilidade bloqueada: som de recusa
 * (`abilityDisabled`) + toast com o requisito que falta. O motivo é resolvido
 * por quem chama (a barra de habilidades conhece cooldown, nível e custo).
 */
export function useAbilityFeedback() {
  const { playSound } = useSoundEffects();
  const { showToast } = useToast();
  const lastAtRef = useRef(0);

  return useCallback(
    (text: string) => {
      const now = Date.now();
      if (now - lastAtRef.current < FEEDBACK_THROTTLE_MS) return;
      lastAtRef.current = now;

      playSound("abilityDisabled");
      showToast({ icon: ABILITY_TOAST_ICON, text });
    },
    [playSound, showToast],
  );
}
