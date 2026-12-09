import type { RefObject } from "react";

import type { PetSkillVisualEvent } from "@/gameRules/battle/petSkill/types";

/**
 * Evento visual da habilidade do pet + `nonce`: o `nonce` força a animação a
 * reiniciar quando o mesmo efeito dispara de novo antes do anterior terminar
 * (dois tornados seguidos não podem reaproveitar a mesma montagem).
 */
export type PetSkillVisual = PetSkillVisualEvent & { nonce: number };

export type Props = {
  enabled: boolean;
  cooldownMs: number;
  isPaused: boolean;
  /**
   * Pausa global da batalha (menu de batalha aberto, intro, vitória...):
   * congela o cooldown — a batalha pausada não regenera habilidade.
   */
  isPausedRef?: RefObject<boolean>;
  onTrigger: () => void;
};
