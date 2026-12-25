import { useCallback, useEffect, useRef, useState } from "react";
import { usePlayer } from "@/contexts/PlayerContext";
import { useNavbar } from "@/contexts/Navbar/NavbarContext";
import { useGameControls } from "@/contexts/GameControlsContext";
import { isPlayerRestrained } from "@/gameRules/battle/playerStates";
import { registerParryTap } from "@/gameRules/battle/parry";
import { isPlayerFrozen } from "@/gameRules/battle/status/statusEffects";
import { isMovementLocked } from "@/gameRules/movement/state";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { MOVEMENT_CONTROL_MODE_KEY } from "@/data/storageKeys";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useDashDetection } from "./dashDetection/useDashDetection";

import { DIR_KEYS, type Dir } from "./useKeyboardMovementHelpers";
import { createMovementControls } from "./movementControls";

type MovementControlMode = "joystick" | "buttons";

function readControlMode(): MovementControlMode {
  return localStorage.getItem(MOVEMENT_CONTROL_MODE_KEY) === "buttons"
    ? "buttons"
    : "joystick";
}

export function useKeyboardMovement() {
  const {
    player,
    moveUp,
    moveDown,
    moveLeft,
    moveRight,
    face,
    moveUpBattle,
    toggleCrouch,
    startMoveLeft,
    stopMoveLeft,
    startMoveRight,
    stopMoveRight,
    startMoveUpExplore,
    stopMoveUpExplore,
    startMoveDownExplore,
    stopMoveDownExplore,
    startMoveLeftExplore,
    stopMoveLeftExplore,
    startMoveRightExplore,
    stopMoveRightExplore,
    dash,
    parryTapsRef,
  } = usePlayer();

  const { isNavOpen } = useNavbar();
  const { activeControls, pushControls } = useGameControls();

  const isLocked = isMovementLocked(player.mode, isNavOpen);
  const isBattle = player.mode === "battle";

  const [mode, setMode] = useState<MovementControlMode>(readControlMode);
  useEffect(() => {
    localStorage.setItem(MOVEMENT_CONTROL_MODE_KEY, mode);
  }, [mode]);
  const [pressed, setPressed] = useState<Set<Dir>>(new Set());

  const press = useCallback((dir: Dir) => {
    setPressed((prev) => {
      if (prev.has(dir)) return prev;
      return new Set(prev).add(dir);
    });
  }, []);

  const release = useCallback((dir: Dir) => {
    setPressed((prev) => {
      if (!prev.has(dir)) return prev;
      const next = new Set(prev);
      next.delete(dir);
      return next;
    });
  }, []);

  const isLockedRef = useLatestRef(isLocked);
  const isBattleRef = useLatestRef(isBattle);

  const moveUpRef = useLatestRef(moveUp);
  const moveDownRef = useLatestRef(moveDown);
  const moveLeftRef = useLatestRef(moveLeft);
  const moveRightRef = useLatestRef(moveRight);
  const faceRef = useLatestRef(face);

  const moveUpBattleRef = useLatestRef(moveUpBattle);
  const toggleCrouchRef = useLatestRef(toggleCrouch);

  const startMoveLeftRef = useLatestRef(startMoveLeft);
  const stopMoveLeftRef = useLatestRef(stopMoveLeft);
  const startMoveRightRef = useLatestRef(startMoveRight);
  const stopMoveRightRef = useLatestRef(stopMoveRight);
  const startMoveUpExploreRef = useLatestRef(startMoveUpExplore);
  const stopMoveUpExploreRef = useLatestRef(stopMoveUpExplore);
  const startMoveDownExploreRef = useLatestRef(startMoveDownExplore);
  const stopMoveDownExploreRef = useLatestRef(stopMoveDownExplore);
  const startMoveLeftExploreRef = useLatestRef(startMoveLeftExplore);
  const stopMoveLeftExploreRef = useLatestRef(stopMoveLeftExplore);
  const startMoveRightExploreRef = useLatestRef(startMoveRightExplore);
  const stopMoveRightExploreRef = useLatestRef(stopMoveRightExplore);

  const { progress } = useCharacterProgress();
  const progressRef = useLatestRef(progress);
  const playerRef = useLatestRef(player);

  const dashRef = useLatestRef(dash);
  const lastLeftPressRef = useRef(0);
  const lastRightPressRef = useRef(0);
  const lastDashTimeRef = useRef(0);
  const isUpHeldRef = useRef(false);
  const isDownHeldRef = useRef(false);
  const isLeftHeldRef = useRef(false);
  const isRightHeldRef = useRef(false);

  useEffect(() => {
    if (!isLocked) return;

    isUpHeldRef.current = false;
    isDownHeldRef.current = false;
    isLeftHeldRef.current = false;
    isRightHeldRef.current = false;

    stopMoveUpExploreRef.current();
    stopMoveDownExploreRef.current();
    stopMoveLeftExploreRef.current();
    stopMoveRightExploreRef.current();

    setPressed(new Set());
  }, [
    isLocked,
    stopMoveDownExploreRef,
    stopMoveLeftExploreRef,
    stopMoveRightExploreRef,
    stopMoveUpExploreRef,
  ]);

  const pushControlsRef = useLatestRef(pushControls);

  const pressRef = useLatestRef(press);
  const releaseRef = useLatestRef(release);

  const dashRefs = {
    progressRef,
    playerRef,
    dashRef,
    lastLeftPressRef,
    lastRightPressRef,
    lastDashTimeRef,
    isLeftHeldRef,
    isRightHeldRef,
  };
  const { tryDashRef, dashNow, canDash } = useDashDetection(dashRefs);

  /** Dash do botão: para onde o direcional aponta ou, parado, para a frente. */
  function dashForward() {
    if (isLocked || !isBattle || isPlayerRestrained(player)) return;
    const isLeft =
      isLeftHeldRef.current ||
      (!isRightHeldRef.current && player.battleDirection === "left");
    if (isLeft) dashNow("left", startMoveLeftRef);
    else dashNow("right", startMoveRightRef);
  }

  useEffect(() => {

    function onKeyDown(e: KeyboardEvent) {
      const dir = DIR_KEYS[e.key];
      if (!dir) return;
      // Explore: CTRL+direção vira no lugar sem sair do tile.
      if ((e.ctrlKey || e.metaKey) && !isBattleRef.current && !isLockedRef.current) {
        e.preventDefault();
        faceRef.current(dir);
        return;
      }
      pressRef.current(dir);
    }

    function onKeyUp(e: KeyboardEvent) {
      const dir = DIR_KEYS[e.key];
      if (dir) releaseRef.current(dir);
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [faceRef, isBattleRef, isLockedRef, pressRef, releaseRef]);

  // A camada de controle é construída fora do hook (`movementControls.ts`);
  // aqui só ficam o empilhamento e o cleanup na desmontagem.
  useEffect(() => {
    const { layer, cleanup } = createMovementControls({
      isLockedRef,
      isBattleRef,
      playerRef,
      isUpHeldRef,
      isDownHeldRef,
      isLeftHeldRef,
      isRightHeldRef,
      moveUpRef,
      moveDownRef,
      moveUpBattleRef,
      toggleCrouchRef,
      moveLeftRef,
      moveRightRef,
      startMoveLeftRef,
      stopMoveLeftRef,
      startMoveRightRef,
      stopMoveRightRef,
      startMoveUpExploreRef,
      stopMoveUpExploreRef,
      startMoveDownExploreRef,
      stopMoveDownExploreRef,
      startMoveLeftExploreRef,
      stopMoveLeftExploreRef,
      startMoveRightExploreRef,
      stopMoveRightExploreRef,
      onBattleTap: (side) => {
        if (isPlayerFrozen(playerRef.current)) return;
        registerParryTap(parryTapsRef.current, side, Date.now());
      },
      tryDashRef,
    });

    const remove = pushControlsRef.current(layer);
    return () => {
      cleanup();
      remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    pressed,
    mode,
    setMode,
    activeControls,
    press,
    release,
    dashForward,
    canDash: isBattle && canDash(),
  };
}
