import type { Props } from "./types";
import { useRef, useCallback } from "react";
import { DEFAULT_CHARACTER, isCharacter } from "@/data/characters/list";
import { createMeleeWindup } from "@/gameRules/npc/meleeWindup";
import { createNpcPressure } from "@/gameRules/battle/npc/npcPressure";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import { logPlay } from "@/utils/replay/audioEventLog";
import type { RefObject } from "react";

type Params = {
  props: Props;
  forceIdle: boolean;
  attackSoundPlayedRef: RefObject<boolean>;
};

/** Valores e callbacks mais recentes em ref: o tick da IA os lê sem ser recriado a cada render. */
export function useNpcLiveRefs({
  props,
  forceIdle,
  attackSoundPlayedRef,
}: Params) {
  const {
    playerX,
    playerY,
    playerState,
    playerDirection,
    playerCharacter,
    isPaused,
    npcType,
    onProjectileHit,
    onMeleeHit,
    onSummon,
    onPullPlayer,
    isAlfa,
    onSummonFromRight,
    onDragPlayer,
    npcClass,
    getPlayerMaxHp,
    obstacles,
    onGrabPlayer,
    onThrowStart,
    onThrowPlayer,
    onLaunchPlayer,
    onSetNpcHp,
    onPushPlayer,
    onRamPushPlayer,
    onGroundPaperHit,
    onPaperExplode,
    onArmorBuff,
    onLaserHit,
    onProjectileMiss,
    onStuckPaperExplode,
    onApplyDebuff,
    onSystemMessage,
    onFixedHit,
    onExecutePlayer,
    onBurstHit,
  } = props;

  const playerXRef = useLatestRef(playerX);
  const playerYRef = useLatestRef(playerY);
  const playerStateRef = useLatestRef(playerState);
  const playerDirectionRef = useLatestRef(playerDirection);
  const playerCharacterRef = useLatestRef(
    isCharacter(playerCharacter) ? playerCharacter : DEFAULT_CHARACTER,
  );
  const forceIdleRef = useLatestRef(forceIdle);
  const isPausedRef = useLatestRef(isPaused);
  const npcTypeRef = useLatestRef(npcType);
  const onProjectileHitRef = useLatestRef(onProjectileHit);
  const onMeleeHitRef = useLatestRef(onMeleeHit);
  const onSummonRef = useLatestRef(onSummon);
  const onPullPlayerRef = useLatestRef(onPullPlayer);
  const isAlfaRef = useLatestRef(isAlfa);
  const onSummonFromRightRef = useLatestRef(onSummonFromRight);
  const onDragPlayerRef = useLatestRef(onDragPlayer);
  const lastAttackRef = useRef(0);
  const summonTimerRef = useRef(0);
  const pressureRef = useRef(createNpcPressure());
  const meleeWindupRef = useRef(createMeleeWindup());
  /** Quanto o relógio do NPC já se adiantou na fúria, em ms. */
  const furyLeadRef = useRef(0);
  const npcClassRef = useLatestRef(npcClass);
  const getPlayerMaxHpRef = useLatestRef(getPlayerMaxHp);
  const obstaclesRef = useLatestRef(obstacles ?? []);
  /**
   * Velocidade vertical do NPC em mapa com obstáculos. Fica em ref (e não no
   * `NPCBattleState`) porque só a física de plataforma do host a usa — o
   * snapshot do co-op e o rewind já carregam o `y` resultante.
   */
  const npcVelYRef = useRef(0);

  const { playSound, stopSound } = useSoundEffects();
  /**
   * `playSound` gravado no replay. Marca `attackSoundPlayedRef` para que um
   * NPC que já tem som próprio de disparo (Maugrelo, Hungry King…) não ganhe
   * o aviso genérico de ataque à distância por cima.
   */
  const loggedPlaySound = useCallback(
    (sound: Parameters<typeof playSound>[0], loop?: boolean) => {
      attackSoundPlayedRef.current = true;
      logPlay(sound, loop);
      playSound(sound, loop);
    },
    [attackSoundPlayedRef, playSound],
  );
  const onGrabPlayerRef = useLatestRef(onGrabPlayer);
  const onLaunchPlayerRef = useLatestRef(onLaunchPlayer);
  const onSetNpcHpRef = useLatestRef(onSetNpcHp);
  const onThrowStartRef = useLatestRef(onThrowStart);
  const onThrowPlayerRef = useLatestRef(onThrowPlayer);
  const onPushPlayerRef = useLatestRef(onPushPlayer);
  const onRamPushPlayerRef = useLatestRef(onRamPushPlayer);

  const onProjectileDestroyed = useCallback(() => {
    playSound("projectileHit");
    logPlay("projectileHit");
  }, [playSound]);
  const onGroundPaperHitRef = useLatestRef(onGroundPaperHit);
  const onPaperExplodeRef = useLatestRef(onPaperExplode);
  const onArmorBuffRef = useLatestRef(onArmorBuff);
  const onLaserHitRef = useLatestRef(onLaserHit);
  const onProjectileMissRef = useLatestRef(onProjectileMiss);
  const onStuckPaperExplodeRef = useLatestRef(onStuckPaperExplode);
  const onApplyDebuffRef = useLatestRef(onApplyDebuff);
  const onSystemMessageRef = useLatestRef(onSystemMessage);
  const onFixedHitRef = useLatestRef(onFixedHit);
  const onExecutePlayerRef = useLatestRef(onExecutePlayer);
  const onBurstHitRef = useLatestRef(onBurstHit);

  return {
    playerXRef,
    playerYRef,
    onMeleeHitRef,
    onProjectileHitRef,
    onPullPlayerRef,
    onPushPlayerRef,
    onRamPushPlayerRef,
    onGrabPlayerRef,
    onThrowStartRef,
    onLaunchPlayerRef,
    onSetNpcHpRef,
    onThrowPlayerRef,
    onDragPlayerRef,
    onBurstHitRef,
    onGroundPaperHitRef,
    onStuckPaperExplodeRef,
    onLaserHitRef,
    onFixedHitRef,
    getPlayerMaxHpRef,
    pressureRef,
    meleeWindupRef,
    onExecutePlayerRef,
    onApplyDebuffRef,
    npcTypeRef,
    playSound,
    stopSound,
    onProjectileMissRef,
    onProjectileDestroyed,
    lastAttackRef,
    obstaclesRef,
    isPausedRef,
    playerStateRef,
    playerDirectionRef,
    npcClassRef,
    npcVelYRef,
    loggedPlaySound,
    furyLeadRef,
    playerCharacterRef,
    onSummonRef,
    isAlfaRef,
    onSummonFromRightRef,
    summonTimerRef,
    onPaperExplodeRef,
    onArmorBuffRef,
    onSystemMessageRef,
    forceIdleRef,
  };
}
