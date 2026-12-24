import { useCallback, useEffect, useRef } from "react";

import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { useLaricellCooldown } from "@/hooks/battle/player/characters/laricell/useLaricellCooldown";
import { useLatestRef } from "@/hooks/useLatestRef";
import { combatService } from "@/services/combat";
import {
  getMachineGamaLaserLine,
  isInMachineGamaLaser,
  type MachineGamaLaserBeam,
} from "@/gameRules/battle/characters/babidi/machineGamaLaser";
import { atLeastMinDamage } from "@/gameRules/battle/damage/minDamage";
import { accumulateVampirism } from "@/gameRules/battle/vampirism/accumulateVampirism";
import { clampX } from "@/gameRules/movement/clampX";
import { getAbilityDamageType } from "@/data/characters/abilities";
import { BabidiMachineGamaLaserConstants } from "@/data/characters/babidi";
import type { DamageArmor } from "@/utils/types/battle/damageKind";
import type { MachineGamaLaserApi, Props } from "./types";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";
import { useEagerState } from "@/hooks/useEagerState";

const LASER_DAMAGE_KIND = getAbilityDamageType("machineGamaLaser");

/**
 * Laser dos olhos do Machine Gama (#713), disponível só enquanto o jogador o
 * controla. Segue as regras de todo laser: nasce na entidade, causa dano e
 * empurra a cada tick quem está na faixa, e é revelado dos olhos até o ponto
 * em que termina.
 *
 * O feixe acompanha o Machine Gama (posição e direção) em vez de travá-lo no
 * lugar. A duração conta em ticks, não em relógio: tick pausado não anda, então
 * o menu aberto não consome o disparo.
 */
export function useMachineGamaLaser({
  player,
  PLAYER_SIZE,
  char,
  playerClass,
  cooldownReduction,
  npc,
  npcArmor,
  setNpcHP,
  summons,
  setSummons,
  giveSummonRewards,
  vampirism,
  playerMaxHp,
  setPlayerHP,
  spawnDamageNumber,
  registerHitRef,
  freezeActionsUntilRef,
  isPausedRef,
  battleEndedRef,
  playSound,
}: Props): MachineGamaLaserApi {
  const { stopSound } = useSoundEffects();
  const [phase, setPhase] = useEagerState<MachineGamaLaserBeam["phase"] | null>(
    null,
  );
  const firing = phase !== null;
  const firingRef = useRef(false);
  const vampPendingRef = useRef(0);
  const { arm, isReady, remaining } = useLaricellCooldown({
    isPausedRef,
    cooldownReduction,
  });

  const inControl = !!player.machineGamaControl;

  const press = useCallback(() => {
    if (!inControl || firingRef.current || !isReady()) return;
    if (isPausedRef.current || battleEndedRef.current) return;
    if (freezeActionsUntilRef.current > Date.now()) return;
    firingRef.current = true;
    vampPendingRef.current = 0;
    arm(BabidiMachineGamaLaserConstants.COOLDOWN_MS);
    setPhase("starting");
    playSound("laser", true);
  }, [arm, battleEndedRef, freezeActionsUntilRef, inControl, isPausedRef, isReady, playSound, setPhase]);

  const aimLine = () =>
    getMachineGamaLaserLine(player, PLAYER_SIZE, [
      npc,
      ...summons.filter((summon) => !summon.isDying && summon.hp > 0),
    ]);

  const strikeRef = useLatestRef(() => {
    const beam = aimLine();
    const raw =
      combatService.calculatePlayerDamage(char.stats.strength, playerClass) *
      BabidiMachineGamaLaserConstants.DAMAGE_RATIO;
    const push =
      (beam.facing === "left" ? -1 : 1) *
      BabidiMachineGamaLaserConstants.PUSH_PX;

    const resolveHit = (
      target: { x: number; y: number },
      armor: DamageArmor,
      type: DamageType,
    ) => {
      const damage = atLeastMinDamage(
        Math.round(combatService.applyArmor(raw, LASER_DAMAGE_KIND, armor)),
      );
      spawnDamageNumber(damage, target.x, target.y, type);
      registerHitRef.current?.(damage);
      vampPendingRef.current = accumulateVampirism({
        pending: vampPendingRef.current,
        damage,
        source: "other",
        vampirism,
        playerMaxHp,
        setPlayerHP,
      });
      return damage;
    };

    if (isInMachineGamaLaser(npc, beam, PLAYER_SIZE)) {
      const damage = resolveHit(npc, npcArmor, "npc");
      setNpcHP((hp) => Math.max(0, hp - damage));
      npc.updateNpc({ x: clampX(npc.x + push) });
    }

    const struck = new Map<string, number>();
    for (const summon of summons) {
      if (summon.isDying || summon.hp <= 0) continue;
      if (!isInMachineGamaLaser(summon, beam, PLAYER_SIZE)) continue;
      struck.set(
        summon.id,
        resolveHit(summon, summon.armor as DamageArmor, "summon"),
      );
    }
    if (struck.size === 0) return;

    const killed = summons.some((s) => s.hp <= (struck.get(s.id) ?? 0));
    setSummons((prev) =>
      prev.flatMap((s) => {
        const damage = struck.get(s.id);
        if (damage === undefined) return [s];
        const hp = s.hp - damage;
        return hp <= 0 ? [] : [{ ...s, hp, x: clampX(s.x + push) }];
      }),
    );
    if (killed) giveSummonRewards("rare");
  });

  // Só `firing` e `inControl` reabrem o loop: posição, HP e summons são lidos
  // pelo ref a cada tick.
  useEffect(() => {
    if (!firing) return;

    const stop = () => {
      firingRef.current = false;
      stopSound("laser");
      setPhase(null);
    };
    if (!inControl) {
      stop();
      return;
    }

    const { TICK_MS, DURATION_MS, TRANSITION_MS } =
      BabidiMachineGamaLaserConstants;
    let elapsed = 0;
    const id = setGameInterval(() => {
      if (battleEndedRef.current) {
        stop();
        return;
      }
      if (isPausedRef.current) return;
      elapsed += TICK_MS;

      if (elapsed >= DURATION_MS + TRANSITION_MS) {
        stop();
        return;
      }
      if (elapsed >= DURATION_MS) {
        setPhase("ending");
        stopSound("laser");
        return;
      }
      if (elapsed >= TRANSITION_MS) setPhase("active");
      strikeRef.current();
    }, TICK_MS);

    return () => {
      clearGameInterval(id);
      stopSound("laser");
    };
  }, [battleEndedRef, firing, inControl, isPausedRef, setPhase, stopSound, strikeRef]);

  return {
    beam:
      phase === null || !inControl
        ? null
        : { ...aimLine(), phase },
    press,
    usable: inControl && !firing && remaining <= 0,
    remaining,
  };
}
