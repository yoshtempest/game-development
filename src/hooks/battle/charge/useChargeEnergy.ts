import { useEffect, useRef } from "react";

import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useChargeParticles } from "@/hooks/battle/charge/useParticles";
import { useWorldFreezeAllowedRef } from "@/hooks/battle/utilities/useWorldFreezeAllowed";
import { applyTime, clearTime, freezeWorldSpec } from "@/gameRules/battle/time";
import {
  isPlayerFrozen,
  isPlayerParalyzed,
} from "@/gameRules/battle/status/statusEffects";
import {
  CHARGE_ENERGY_PER_TICK,
  CHARGE_ENERGY_TICK_MS,
  CHARGE_TIME,
} from "@/data/battle/charge";
import {
  YVEL_CHARGE_FREEZE_MAX_MS,
  YVEL_CHARGE_FREEZE_TIME_ID,
  pickUsefulYvelWeapon,
} from "@/data/characters/yvel/yvelWeapons";
import { logPlay, logStop } from "@/utils/replay/audioEventLog";
import type { Props } from "./types";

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
  npcX,
  npcY,
  playerCooldown,
  isEnding,
  isPausedRef,
  battleManaRef,
  timeRef,
  setPlayer,
  setPlayerState,
  weapon,
  equipWeapon,
}: Props) {
  const { playSound, stopSound } = useSoundEffects();
  const particlesHook = useChargeParticles();

  const chargeSound: SoundId =
    player.character === "ematron" ? "chargingKi" : "chargingAttack";

  const chargeStartRef = useRef(0);
  const isHoldingRef = useRef(false);

  /**
   * Carga do yvel (issue #217): enquanto ele carrega, o mundo inteiro congela
   * pela regra de time (NPC, summons, projéteis...) — o player segue livre
   * porque não é `TimeKind`. Soltar, cancelar ou desmontar sempre limpa o
   * efeito; o teto `YVEL_CHARGE_FREEZE_MAX_MS` cobre o caso de segurar
   * indefinidamente. Em sala online o mundo não congela (#624).
   */
  const freezeAllowedRef = useWorldFreezeAllowedRef();
  const freezesWorld = player.character === "yvel";

  function startCharge() {
    if (isEnding.current) return;
    if (!playerCooldown.current) return;
    if (isHoldingRef.current) return;
    if (isPlayerFrozen(player) || isPlayerParalyzed(player)) return;

    isHoldingRef.current = true;
    chargeStartRef.current = Date.now();
    particlesHook.start();
    playSound(chargeSound, true);
    logPlay(chargeSound, true);
    setPlayerState("charging");
    if (freezesWorld && freezeAllowedRef.current) {
      timeRef.current = applyTime(
        timeRef.current,
        freezeWorldSpec(YVEL_CHARGE_FREEZE_TIME_ID, YVEL_CHARGE_FREEZE_MAX_MS),
      );
    }
  }

  function cancelCharge() {
    if (!isHoldingRef.current) return;
    isHoldingRef.current = false;
    particlesHook.stop();
    stopSound(chargeSound);
    logStop(chargeSound);
    if (freezesWorld) {
      timeRef.current = clearTime(timeRef.current, YVEL_CHARGE_FREEZE_TIME_ID);
    }
    // Quem tirou o personagem do `charging` (agarrão, queda, habilidade) já
    // escolheu o estado dele.
    setPlayer((p) => (p.state === "charging" ? { ...p, state: "idle" } : p));
  }

  function releaseCharge() {
    if (!isHoldingRef.current) return;
    const completed = Date.now() - chargeStartRef.current >= CHARGE_TIME;
    cancelCharge();

    if (completed && weapon && equipWeapon) {
      equipWeapon(
        pickUsefulYvelWeapon(
          Math.hypot(npcX - player.x, npcY - player.y),
          weapon,
        ),
      );
    }
  }

  const { isCharging } = particlesHook;
  const playerStateRef = useLatestRef(player.state);
  const cancelChargeRef = useLatestRef(cancelCharge);

  useEffect(() => {
    if (!isCharging) return;
    const id = setInterval(() => {
      if (isPausedRef.current) return;
      // O "soltar" pode se perder num lock de ação: fora do estado `charging`
      // a carga termina, senão a energia subiria sozinha.
      if (playerStateRef.current !== "charging") {
        cancelChargeRef.current();
        return;
      }
      battleManaRef.current?.restoreMana(CHARGE_ENERGY_PER_TICK);
    }, CHARGE_ENERGY_TICK_MS);
    return () => clearInterval(id);
  }, [battleManaRef, cancelChargeRef, isCharging, isPausedRef, playerStateRef]);

  return {
    isCharging,
    chargeReady: particlesHook.chargeReady,
    particles: particlesHook.particles,
    startCharge,
    releaseCharge,
    cancelCharge,
  };
}
