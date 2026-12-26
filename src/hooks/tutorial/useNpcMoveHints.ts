import { useEffect } from "react";

import { useToast } from "@/contexts/ToastContext";
import {
  isNpcAttackLightHidden,
  NPC_MOVE_HINTS,
} from "@/data/battle/npcMoveHints";
import { NPC_MOVE_HINTS_KEY } from "@/data/storageKeys";
import type { NpcTrait } from "@/utils/types/npc/npc";

/** Mais longo que o toast comum: é lido no meio da luta. */
const HINT_MS = 7000;

function loadSeen(): string[] {
  return (localStorage.getItem(NPC_MOVE_HINTS_KEY) ?? "").split(",");
}

/**
 * Ensina cada aviso do NPC na primeira vez que ele aparece. É do aparelho, não
 * do slot, como a dica de controles.
 */
export function useNpcMoveHints(trait: NpcTrait | undefined, icon: string) {
  const { showToast } = useToast();

  useEffect(() => {
    if (isNpcAttackLightHidden(trait)) return;
    const text = trait && NPC_MOVE_HINTS[trait];
    if (!text) return;
    const seen = loadSeen();
    if (seen.includes(trait)) return;
    localStorage.setItem(
      NPC_MOVE_HINTS_KEY,
      [...seen, trait].filter(Boolean).join(","),
    );
    showToast({ icon, text, duration: HINT_MS });
  }, [trait, icon, showToast]);
}
