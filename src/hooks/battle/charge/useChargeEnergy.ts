import { useEffect, useRef } from "react";

import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useChargeParticles } from "@/hooks/battle/charge/useParticles";
import {
  isPlayerFrozen,
  isPlayerParalyzed,
} from "@/gameRules/battle/status/statusEffects";
import {
  CHARGE_ENERGY_PER_TICK,
  CHARGE_ENERGY_TICK_MS,
} from "@/data/battle/charge";
import { logPlay, logStop } from "@/utils/replay/audioEventLog";
import type { Props } from "./types";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";

/**
 * Carregar energia (issue #737): segurar o botão de ataque prende o personagem
 * no estado `charging` e devolve energia a cada tick; soltar encerra. Era o
 * ataque carregado — soltar não causa mais dano nem investida.
 *
 * A energia é a do personagem (mana, Ki, stamina…): todas moram no mesmo pool
 * do `BattleManaContext`.
 */
export function useChargeEnergy({
  player,
  playerCooldown,
  isEnding,
  isPausedRef,
  battleManaRef,
  setPlayer,
  setPlayerState,
}: Props) {
  const { playSound, stopSound } = useSoundEffects();
  const particlesHook = useChargeParticles();

  const chargeSound: SoundId =
    player.character === "ematron" ? "chargingKi" : "chargingAttack";

  const isHoldingRef = useRef(false);

  function startCharge(): boolean {
    if (isEnding.current) return false;
    if (!playerCooldown.current) return false;
    if (isHoldingRef.current) return false;
    if (isPlayerFrozen(player) || isPlayerParalyzed(player)) return false;

    isHoldingRef.current = true;
    particlesHook.start();
    playSound(chargeSound, true);
    logPlay(chargeSound, true);
    setPlayerState("charging");
    return true;
  }

  function cancelCharge() {
    if (!isHoldingRef.current) return;
    isHoldingRef.current = false;
    particlesHook.stop();
    stopSound(chargeSound);
    logStop(chargeSound);
    // Quem tirou o personagem do `charging` (agarrão, queda, habilidade) já
    // escolheu o estado dele.
    setPlayer((p) => (p.state === "charging" ? { ...p, state: "idle" } : p));
  }

  const { isCharging } = particlesHook;
  const playerStateRef = useLatestRef(player.state);
  const cancelChargeRef = useLatestRef(cancelCharge);

  useEffect(() => {
    if (!isCharging) return;
    const id = setGameInterval(() => {
      if (isPausedRef.current) return;
      // O "soltar" pode se perder num lock de ação: fora do estado `charging`
      // a carga termina, senão a energia subiria sozinha.
      if (playerStateRef.current !== "charging") {
        cancelChargeRef.current();
        return;
      }
      battleManaRef.current?.restoreMana(CHARGE_ENERGY_PER_TICK);
    }, CHARGE_ENERGY_TICK_MS);
    return () => clearGameInterval(id);
  }, [battleManaRef, cancelChargeRef, isCharging, isPausedRef, playerStateRef]);

  return {
    isCharging,
    chargeReady: particlesHook.chargeReady,
    particles: particlesHook.particles,
    startCharge,
    /** Soltar o botão e interromper a carga são a mesma coisa. */
    cancelCharge,
  };
}
