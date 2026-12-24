import { useCallback, useEffect, useRef } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useMenuPause } from "@/hooks/battle/utilities/useMenuPause";
import {
  GENKI_DAMA_BASE_RADIUS,
  GENKI_DAMA_DRAIN_END_INTERVAL_MS,
  GENKI_DAMA_DRAIN_RAMP_MS,
  GENKI_DAMA_DRAIN_START_INTERVAL_MS,
  GENKI_DAMA_GROW_INTERVAL_MS,
  GENKI_DAMA_GROW_MULTIPLIER,
  GENKI_DAMA_HOVER_OFFSET,
  GENKI_DAMA_INITIAL_COST,
  GENKI_DAMA_LAND_CROUCH_MS,
  GENKI_DAMA_MAX_DAMAGE_MULTIPLIER,
  GENKI_DAMA_RISE_MS,
  GENKI_DAMA_THROW_MS,
} from "@/data/characters/ematron";
import type { GenkiDamaVisual } from "@/utils/types/character/ematron";
import { useSkillGuard } from "@/hooks/battle/player/characters/skillGuard/useSkillGuard";
import {
  createGenkiDamaLaunch,
  stepGenkiDamaFlight,
} from "@/gameRules/battle/characters/ematron/genkiDamaFlight";
import type { GenkiDamaProps } from "./types";
import {
  clearGameInterval,
  setGameInterval,
  type GameIntervalId,
} from "@/utils/gameTicker";
import { useEagerState } from "@/hooks/useEagerState";

/**
 * Genki Dama do Ematron: segurar o botão faz o personagem flutuar 300px em y
 * (sprite falling.webp) em 2.5s. Ao chegar no topo troca para
 * `preparingGenkiDama.webp` e surge a instância `genkiDama.webp` pairando acima
 * dele, que cresce 1.2x por segundo enquanto o Ki é drenado (1 Ki a cada 200ms,
 * rampeando até 1 Ki a cada 40ms em 5s). Soltar durante a subida derruba o
 * jogador (falling → idleCrounched → idle). Soltar no preparing troca para
 * `throwGenkiDama.webp`, arremessa a Genki Dama ao inimigo principal num arco
 * com gravidade e resistência do ar (`genkiDamaFlight`) e aplica dano em área proporcional ao tamanho (máx 7x o dano do ataque básico).
 */
export function useEmatronGenkiDama({
  player,
  setPlayer,
  battleManaRef,
  freezeActionsUntilRef,
  honoredFallRef,
  genkiDamaRiseStartRef,
  genkiDamaRiseStartYRef,
  npc,
  onExplode,
  playSound,
  onUsed,
  isPausedRef,
  disabledRef,
  battleEndedRef,
}: GenkiDamaProps) {
  const [genkiDamaVisual, setGenkiDamaVisual] =
    useEagerState<GenkiDamaVisual | null>(null);

  const activeRef = useRef(false);
  const phaseRef = useRef<"rising" | "preparing" | "throwing">("rising");
  const scaleRef = useRef(1);
  const nextDrainAtRef = useRef(0);
  /** true enquanto o jogador ainda não pousou depois do release/cancel. */
  const landPendingRef = useRef(false);

  const holdTickerRef = useRef<GameIntervalId | null>(null);
  const drainIntervalRef = useRef<GameIntervalId | null>(null);
  const growTimerRef = useRef<GameIntervalId | null>(null);
  const throwIntervalRef = useRef<GameIntervalId | null>(null);

  const setPlayerRef = useLatestRef(setPlayer);
  const playerRef = useLatestRef(player);
  const npcRef = useLatestRef(npc);
  const onExplodeRef = useLatestRef(onExplode);
  const onUsedRef = useLatestRef(onUsed);
  const playSoundRef = useLatestRef(playSound);
  const { isMenuOpenRef } = useMenuPause();

  const { usableRef: canUseRef, shouldCancelRef } = useSkillGuard({
    player,
    character: "ematron",
    freezeActionsUntilRef,
    disabledRef,
    isPausedRef,
    battleEndedRef,
    extraUsable: () =>
      (battleManaRef.current?.playerMana ?? 0) >= GENKI_DAMA_INITIAL_COST,
  });

  const clearTimers = useCallback(() => {
    if (holdTickerRef.current) {
      clearGameInterval(holdTickerRef.current);
      holdTickerRef.current = null;
    }
    if (drainIntervalRef.current) {
      clearGameInterval(drainIntervalRef.current);
      drainIntervalRef.current = null;
    }
    if (growTimerRef.current) {
      clearGameInterval(growTimerRef.current);
      growTimerRef.current = null;
    }
    if (throwIntervalRef.current) {
      clearGameInterval(throwIntervalRef.current);
      throwIntervalRef.current = null;
    }
  }, []);

  const cancel = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = false;
    phaseRef.current = "throwing";
    clearTimers();
    genkiDamaRiseStartRef.current = 0;
    freezeActionsUntilRef.current = Date.now();
    honoredFallRef.current = true;
    landPendingRef.current = true;
    setGenkiDamaVisual(null);
    setPlayerRef.current((p) =>
      p.mode !== "battle" ? p : { ...p, state: "falling" },
    );
  }, [
    clearTimers,
    freezeActionsUntilRef,
    genkiDamaRiseStartRef,
    honoredFallRef,
    setGenkiDamaVisual,
    setPlayerRef,
  ]);

  const cancelRef = useLatestRef(cancel);

  const startThrow = useCallback(
    (startX: number, startY: number) => {
      const launch = createGenkiDamaLaunch(
        startX,
        startY,
        npcRef.current.x,
        npcRef.current.y,
        GENKI_DAMA_THROW_MS,
      );
      let elapsed = 0;
      let lastTick = Date.now();

      throwIntervalRef.current = setGameInterval(() => {
        const now = Date.now();
        const delta = now - lastTick;
        lastTick = now;
        // Menu aberto: a esfera para no ar e segue do mesmo ponto ao fechar.
        if (isMenuOpenRef.current) return;
        elapsed += delta;

        const { x, y, done } = stepGenkiDamaFlight(launch, elapsed);
        setGenkiDamaVisual((v) => (v ? { ...v, phase: "flying", x, y } : v));

        if (!done) return;

        const interval = throwIntervalRef.current;
        throwIntervalRef.current = null;
        if (interval) clearGameInterval(interval);

        const scale = scaleRef.current;
        onExplodeRef.current(
          x,
          y,
          GENKI_DAMA_BASE_RADIUS * scale,
          Math.min(GENKI_DAMA_MAX_DAMAGE_MULTIPLIER, scale),
        );
        playSoundRef.current("explosion");
        setGenkiDamaVisual(null);
        activeRef.current = false;
        setPlayerRef.current((p) =>
          p.mode !== "battle" || p.state !== "throwGenkiDama"
            ? p
            : { ...p, state: "falling" },
        );
      }, 16);
    },
    [
      isMenuOpenRef,
      npcRef,
      onExplodeRef,
      playSoundRef,
      setGenkiDamaVisual,
      setPlayerRef,
    ],
  );

  const release = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = false;
    clearTimers();
    genkiDamaRiseStartRef.current = 0;
    freezeActionsUntilRef.current = Date.now();

    if (phaseRef.current === "rising") {
      honoredFallRef.current = true;
      landPendingRef.current = true;
      setGenkiDamaVisual(null);
      setPlayerRef.current((p) =>
        p.mode !== "battle" ? p : { ...p, state: "falling" },
      );
      return;
    }
    if (phaseRef.current === "preparing") {
      phaseRef.current = "throwing";
      honoredFallRef.current = true;
      landPendingRef.current = true;
      setPlayerRef.current((p) =>
        p.mode !== "battle" ? p : { ...p, state: "throwGenkiDama" },
      );
      const startVisual =
        genkiDamaVisual ??
        (() => {
          const p = playerRef.current;
          return {
            scale: scaleRef.current,
            phase: "preparing" as const,
            x: p.x,
            y: p.y - GENKI_DAMA_HOVER_OFFSET,
          };
        })();
      startThrow(startVisual.x, startVisual.y);
    }
  }, [
    clearTimers,
    freezeActionsUntilRef,
    genkiDamaRiseStartRef,
    genkiDamaVisual,
    honoredFallRef,
    playerRef,
    setGenkiDamaVisual,
    setPlayerRef,
    startThrow,
  ]);

  const releaseRef = useLatestRef(release);

  const enterPreparing = useCallback(() => {
    if (phaseRef.current !== "rising") return;
    phaseRef.current = "preparing";
    scaleRef.current = 1;
    const p = playerRef.current;

    setPlayerRef.current((pp) =>
      pp.mode !== "battle" ? pp : { ...pp, state: "preparingGenkiDama" },
    );
    setGenkiDamaVisual({
      scale: 1,
      phase: "preparing",
      x: p.x,
      y: p.y - GENKI_DAMA_HOVER_OFFSET,
    });

    const now = Date.now();
    nextDrainAtRef.current = now + GENKI_DAMA_DRAIN_START_INTERVAL_MS;
    if (drainIntervalRef.current) clearGameInterval(drainIntervalRef.current);
    drainIntervalRef.current = setGameInterval(() => {
      if (shouldCancelRef.current()) {
        cancelRef.current();
        return;
      }
      if (phaseRef.current !== "preparing") return;

      const at = Date.now();
      if (at < nextDrainAtRef.current) return;

      battleManaRef.current?.consumeMana(1);
      if ((battleManaRef.current?.playerMana ?? 0) <= 0) {
        releaseRef.current();
        return;
      }
      const elapsed = at - genkiDamaRiseStartRef.current;
      const ramp = Math.min(1, elapsed / GENKI_DAMA_DRAIN_RAMP_MS);
      const interval =
        GENKI_DAMA_DRAIN_START_INTERVAL_MS +
        (GENKI_DAMA_DRAIN_END_INTERVAL_MS -
          GENKI_DAMA_DRAIN_START_INTERVAL_MS) *
          ramp;
      nextDrainAtRef.current = at + interval;
    }, 20);

    if (growTimerRef.current) clearGameInterval(growTimerRef.current);
    growTimerRef.current = setGameInterval(() => {
      if (phaseRef.current !== "preparing") return;
      scaleRef.current *= GENKI_DAMA_GROW_MULTIPLIER;
      setGenkiDamaVisual((v) =>
        v && v.phase === "preparing" ? { ...v, scale: scaleRef.current } : v,
      );
    }, GENKI_DAMA_GROW_INTERVAL_MS);
  }, [
    battleManaRef,
    cancelRef,
    genkiDamaRiseStartRef,
    playerRef,
    releaseRef,
    setGenkiDamaVisual,
    setPlayerRef,
    shouldCancelRef,
  ]);

  const enterPreparingRef = useLatestRef(enterPreparing);

  const press = useCallback(() => {
    if (activeRef.current) return;
    if (!canUseRef.current) return;

    const mana = battleManaRef.current;
    if (!mana || !mana.consumeMana(GENKI_DAMA_INITIAL_COST)) return;

    onUsedRef.current?.();
    activeRef.current = true;
    phaseRef.current = "rising";
    landPendingRef.current = false;
    const current = playerRef.current;
    genkiDamaRiseStartRef.current = Date.now();
    genkiDamaRiseStartYRef.current = current.y;
    freezeActionsUntilRef.current = Infinity;

    setPlayerRef.current((p) =>
      p.mode !== "battle" ? p : { ...p, state: "genkiDamaRising" },
    );

    if (holdTickerRef.current) clearGameInterval(holdTickerRef.current);
    holdTickerRef.current = setGameInterval(() => {
      if (shouldCancelRef.current()) {
        cancelRef.current();
        return;
      }
      const phase = phaseRef.current;
      if (phase === "rising") {
        if (Date.now() - genkiDamaRiseStartRef.current >= GENKI_DAMA_RISE_MS) {
          enterPreparingRef.current();
        }
        return;
      }
      if (phase === "preparing") {
        const p = playerRef.current;
        setGenkiDamaVisual((v) =>
          v && v.phase === "preparing"
            ? { ...v, x: p.x, y: p.y - GENKI_DAMA_HOVER_OFFSET }
            : v,
        );
      }
    }, 16);
  }, [
    battleManaRef,
    canUseRef,
    cancelRef,
    enterPreparingRef,
    freezeActionsUntilRef,
    genkiDamaRiseStartRef,
    genkiDamaRiseStartYRef,
    onUsedRef,
    playerRef,
    setGenkiDamaVisual,
    setPlayerRef,
    shouldCancelRef,
  ]);

  // Pouso controlado: quando o release/cancel marcou a queda, o pouso vira
  // idleCrounched (via honoredFallRef na gravidade) e depois de um instante
  // volta para idle e o ref é limpo.
  useEffect(() => {
    if (!landPendingRef.current) return;
    if (
      player.state === "idleCrounched" &&
      Math.abs(player.y - player.groundY) < 1
    ) {
      landPendingRef.current = false;
      honoredFallRef.current = false;
      const timer = setTimeout(() => {
        setPlayerRef.current((p) =>
          p.state === "idleCrounched" ? { ...p, state: "idle" } : p,
        );
      }, GENKI_DAMA_LAND_CROUCH_MS);
      return () => clearTimeout(timer);
    }
    return;
  }, [player.state, player.y, player.groundY, honoredFallRef, setPlayerRef]);

  useEffect(() => {
    const cancel = cancelRef.current;
    return () => {
      if (activeRef.current) cancel();
      clearTimers();
    };
  }, [cancelRef, clearTimers]);

  return {
    genkiDamaVisual,
    press,
    release,
    canUse: canUseRef.current,
  };
}
