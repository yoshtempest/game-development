import { useRef, useSyncExternalStore } from "react";

import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { HealAura } from "@/components/Game/HealAura";
import {
  getHealPulseCount,
  subscribeHealPulse,
} from "@/services/player/healPulse";

type Props = {
  character: CharacterId;
  /** Sentado: a cura é contínua até a vida encher. */
  resting: boolean;
};

/** Animação de cura do jogador local na exploração (issue #735). */
export function ExploreHealAura({ character, resting }: Props) {
  const { progress } = useCharacterProgress();
  const pulse = useSyncExternalStore(subscribeHealPulse, getHealPulseCount);
  // Trocar de cena remonta o jogador; a cura anterior não pode repetir.
  const initialPulseRef = useRef(pulse);

  // `null` é vida cheia (veja `useRegenTimer`).
  const healing = progress[character]?.battleHP != null;
  if (resting && healing) return <HealAura loop />;
  if (pulse === initialPulseRef.current) return null;
  return <HealAura key={pulse} />;
}
