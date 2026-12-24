import { useCallback, useEffect, useRef } from "react";
import type { Dispatch, RefObject, SetStateAction } from "react";

import { useLatestRef } from "@/hooks/useLatestRef";
import { useStableCallback } from "@/hooks/useStableCallback";
import { BabidiDomainConstants } from "@/data/characters/babidi";
import { PLAYER_SPRITE_DIVISOR } from "@/data/grid";
import { BATTLE_SPAWN } from "@/gameRules/battle/spawnPoints";
import type { MachineGamaState } from "./useBabidiDomainExpansion";
import { clearGameInterval, setGameInterval, type GameIntervalId } from "@/utils/gameTicker";

const TICK_MS = 30;
/** O Machine Gama entra por fora da tela, pela esquerda. */
const START_X = -120;
const GAMA_STEP_PX = 8;
const PLAYER_STEP_PX = 6;
/** Distância em que o jogador para de andar e pula. */
const JUMP_DISTANCE_PX = 150;
/** O Machine Gama não para antes disto, para caber inteiro na tela. */
const MIN_STOP_X = 130;
/** O pulo passa um pouco do topo antes de o jogador começar a cair. */
const JUMP_CLEARANCE_PX = 25;
/** Quanto do caminho até o centro do Machine Gama o pulo cobre por tick. */
const JUMP_HOMING = 0.14;
/** Altura (fração do Machine Gama) em que os dois se juntam na queda. */
const MERGE_HEIGHT_RATIO = 0.6;
/** Um golpe no meio do pulo não pode prender a coreografia para sempre. */
const JUMP_TIMEOUT_MS = 2500;

type Boarding = { phase: "walking" | "jumping"; gamaX: number; ms: number };

type Props = {
  player: Player;
  setPlayer: (fn: (p: Player) => Player) => void;
  setMachineGama: Dispatch<SetStateAction<MachineGamaState>>;
  onBoarded: (x: number, y: number) => void;
  freezeActionsUntilRef: RefObject<number>;
  isPausedRef: RefObject<boolean>;
  battleEndedRef: RefObject<boolean>;
  playerSize: number;
};

/**
 * Coreografia de embarque (issue #707): os dois andam um até o outro, o
 * jogador pula até o topo do Machine Gama e cai dentro dele. A vertical é a
 * gravidade normal da batalha (jump → falling); aqui só saem o impulso e o
 * alinhamento horizontal. Os controles ficam travados do começo ao fim.
 */
export function useMachineGamaBoarding({
  player,
  setPlayer,
  setMachineGama,
  onBoarded,
  freezeActionsUntilRef,
  isPausedRef,
  battleEndedRef,
  playerSize,
}: Props) {
  const boardingRef = useRef<Boarding | null>(null);
  const timerRef = useRef<GameIntervalId | null>(null);
  const playerRef = useLatestRef(player);

  const cancelBoarding = useCallback(() => {
    if (timerRef.current) clearGameInterval(timerRef.current);
    timerRef.current = null;
    boardingRef.current = null;
  }, []);

  const tick = useStableCallback(() => {
    const boarding = boardingRef.current;
    if (!boarding || battleEndedRef.current) {
      cancelBoarding();
      setMachineGama(null);
      return;
    }
    // Renovada a cada tick: a trava dura exatamente o que a cena durar.
    freezeActionsUntilRef.current = Date.now() + TICK_MS * 6;
    if (isPausedRef.current) return;

    const groundY = BATTLE_SPAWN.player.y;
    const gamaHeight =
      (playerSize / PLAYER_SPRITE_DIVISOR) *
      BabidiDomainConstants.MACHINE_GAMA_SCALE;
    const p = playerRef.current;

    if (boarding.phase === "walking") {
      const gap = p.x - boarding.gamaX;
      if (gap > JUMP_DISTANCE_PX || boarding.gamaX < MIN_STOP_X) {
        boarding.gamaX += GAMA_STEP_PX;
        setMachineGama({ x: boarding.gamaX, y: groundY, state: "walk" });
      }
      if (gap > JUMP_DISTANCE_PX) {
        setPlayer((prev) => ({
          ...prev,
          x: prev.x - PLAYER_STEP_PX,
          battleDirection: "left",
          state: prev.y >= prev.groundY ? "walk" : prev.state,
        }));
        return;
      }
      if (boarding.gamaX < MIN_STOP_X) return;

      boarding.phase = "jumping";
      // Ele se abre para receber o jogador durante todo o pulo (issue #708).
      setMachineGama({ x: boarding.gamaX, y: groundY, state: "entering" });
      const rise = gamaHeight + JUMP_CLEARANCE_PX;
      // Gravidade 1 por tick: v²/2 é a altura do pulo.
      setPlayer((prev) => ({
        ...prev,
        velY: -Math.sqrt(2 * rise),
        state: "jump",
      }));
      return;
    }

    boarding.ms += TICK_MS;
    const merging = p.velY > 0 && p.y >= groundY - gamaHeight * MERGE_HEIGHT_RATIO;
    if (merging || boarding.ms >= JUMP_TIMEOUT_MS) {
      const { gamaX } = boarding;
      cancelBoarding();
      freezeActionsUntilRef.current = 0;
      onBoarded(gamaX, groundY);
      return;
    }
    setPlayer((prev) => ({
      ...prev,
      x: prev.x + (boarding.gamaX - prev.x) * JUMP_HOMING,
    }));
  });

  const startBoarding = useCallback(() => {
    cancelBoarding();
    boardingRef.current = { phase: "walking", gamaX: START_X, ms: 0 };
    timerRef.current = setGameInterval(tick, TICK_MS);
  }, [cancelBoarding, tick]);

  useEffect(() => cancelBoarding, [cancelBoarding]);

  return { startBoarding, cancelBoarding };
}
