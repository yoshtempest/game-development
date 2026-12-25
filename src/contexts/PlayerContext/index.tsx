import { createParryTaps } from "@/gameRules/battle/parry";
import {
  useState,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { usePlayerMovement } from "@/hooks/player/usePlayerMovement";
import { useBattleMovement } from "@/hooks/battle/player/useMovement";
import { EXPLORE_MOVE_INTERVAL } from "@/gameRules/movement/explore";
import type { BlockedTile } from "@/gameRules/movement/explore";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useNavbar } from "@/contexts/Navbar/NavbarContext";
import { useEquipment } from "@/contexts/Navbar/EquipmentContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { usePlayerAnimation } from "@/hooks/battle/player/usePlayerAnimation";
import { useBasicCombo } from "@/hooks/battle/player/basicCombo/useBasicCombo";
import { useEmatronCombo } from "@/hooks/battle/player/characters/ematron/useCombo";
import { useTimeScale } from "@/hooks/battle/time/useTimeScale";
import { useBattleCollisionRef } from "@/hooks/battle/utilities/useBattleCollisionRef";
import { PLAYER_CLASS_KEY } from "@/data/storageKeys";
import { slotKey } from "@/services/save/slotManager";
import { useSettings } from "@/hooks/settings/useSetting";
import { isMountablePet } from "@/data/characters/pets/petSkills";
import { PlayerStateContext, PlayerActionsContext } from "./types";
import {
  createActionsValue,
  createInitialPlayer,
  createStateValue,
  readInitialPlayerClass,
} from "./helpers";
import { usePlayerMovementActions } from "./usePlayerMovementActions";
import { usePlayerOperations } from "./usePlayerOperations";
import { hasPoseChange } from "@/gameRules/battle/motionOnly";
import { useEagerState } from "@/hooks/useEagerState";

export {
  // eslint-disable-next-line react-refresh/only-export-components
  usePlayer,
  // eslint-disable-next-line react-refresh/only-export-components
  usePlayerActions,
  // eslint-disable-next-line react-refresh/only-export-components
  usePlayerState,
} from "./hooks";


export function PlayerProvider({ children }: { children: ReactNode }) {
  const { difficulty, setDifficulty } = useSettings();

  const [player, setPlayer, playerRef] =
    useEagerState<Player>(createInitialPlayer, hasPoseChange);

  const previousModeRef = useRef<PlayerMode>("explore");
  const battleTenacityRef = useRef(0);
  const { progress } = useCharacterProgress();
  const { timeScaleRef, setTimeScale, resetTimeScale } = useTimeScale();
  const ematronCombo = useEmatronCombo();
  // Natsuki: o básico intercala kick/attack/punch e o punch deriva do windup
  // `preAttack` (mesmo mecanismo do combo do ematron). O press marca aqui qual
  // desfecho este windup apresenta; o `usePlayerAnimation` lê e limpa.
  const natsukiPunchRef = useRef(false);
  const ematronComboMultiplierRef = ematronCombo.multiplierRef;
  const ematronComboActiveRef = ematronCombo.activeRef;
  const ematronComboAirActiveRef = ematronCombo.airActiveRef;
  const ematronComboStepIndexRef = ematronCombo.stepIndexRef;
  const resetEmatronCombo = ematronCombo.reset;
  const basicCombo = useBasicCombo();
  const basicComboActiveRef = basicCombo.activeRef;
  const basicComboStepIndexRef = basicCombo.stepIndexRef;
  const resetBasicCombo = basicCombo.reset;

  useEffect(() => {
    resetEmatronCombo();
    resetBasicCombo();
  }, [player.character, player.mode, resetEmatronCombo, resetBasicCombo]);

  usePlayerAnimation(
    player,
    setPlayer,
    battleTenacityRef,
    (progress[player.character]?.sleep ?? 0) > 0,
    timeScaleRef,
    ematronCombo,
    natsukiPunchRef,
  );

  const movingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (player.moving) {
      if (movingTimerRef.current) clearTimeout(movingTimerRef.current);
      movingTimerRef.current = setTimeout(() => {
        setPlayer((p) => (p.moving ? { ...p, moving: false } : p));
      }, EXPLORE_MOVE_INTERVAL);
    }
    return () => {
      if (movingTimerRef.current) clearTimeout(movingTimerRef.current);
    };
  }, [player.moving, player.gridX, player.gridY, setPlayer]);

  const [currentMap, setCurrentMap] = useState<number[][]>([]);
  const [currentHeightMap, setCurrentHeightMap] = useState<number[][]>([]);
  const blockedTilesRef = useRef<BlockedTile[]>([]);
  const { toggleInventory } = useInventory();
  const { toggleNavbar, registerModeHandlers } = useNavbar();

  // Regras de movimento re-criam as funções a cada render; os refs abaixo
  // garantem que os wrappers estáveis expostos pelo contexto sempre chamem
  // a versão mais recente.
  const movement = usePlayerMovement(
    currentMap,
    currentHeightMap,
    player,
    setPlayer,
    blockedTilesRef,
  );
  const movementRef = useRef(movement);
  movementRef.current = movement;

  const [playerClass, setPlayerClass] =
    useState<PlayerClass>(readInitialPlayerClass);

  useEffect(() => {
    if (playerClass)
      localStorage.setItem(slotKey(PLAYER_CLASS_KEY), playerClass);
  }, [playerClass]);

  const battleCollisionRef = useBattleCollisionRef();
  const lastBlockPressRef = useRef(0);
  const parryTapsRef = useRef(createParryTaps());
  const freezeActionsUntilRef = useRef(0);
  const specialIntroLockRef = useRef(false);
  const playerModeRef = useRef<PlayerMode>(player.mode);
  playerModeRef.current = player.mode;

  const forcePunchRef = useRef(false);

  const honoredRiseStartRef = useRef(0);
  const honoredRiseStartYRef = useRef(0);
  const honoredFallRef = useRef(false);

  const genkiDamaRiseStartRef = useRef(0);
  const genkiDamaRiseStartYRef = useRef(0);

  const battle = useBattleMovement(
    setPlayer,
    battleCollisionRef,
    lastBlockPressRef,
    playerModeRef,
    freezeActionsUntilRef,
    honoredRiseStartRef,
    honoredRiseStartYRef,
    honoredFallRef,
    forcePunchRef,
    ematronCombo,
    playerRef,
    genkiDamaRiseStartRef,
    genkiDamaRiseStartYRef,
    natsukiPunchRef,
    specialIntroLockRef,
    basicCombo,
    parryTapsRef,
  );
  const battleRef = useRef(battle);
  battleRef.current = battle;

  const {
    moveUp,
    moveDown,
    moveLeft,
    moveRight,
    face,
    startMoveUpExplore,
    stopMoveUpExplore,
    startMoveDownExplore,
    stopMoveDownExplore,
    startMoveLeftExplore,
    stopMoveLeftExplore,
    startMoveRightExplore,
    stopMoveRightExplore,
    clearAllIntervals,
    moveUpBattle,
    startMoveLeft,
    stopMoveLeft,
    startMoveRight,
    stopMoveRight,
    blockStart,
    blockEnd,
    toggleCrouch,
    attack,
    startAbility,
    dash,
    setPlayerState,
  } = usePlayerMovementActions(movementRef, battleRef);

  const {
    setBattleCollision,
    setBlockedTiles,
    setMap,
    setHeightMap,
    chooseClass,
    openInventory,
    openNavbar,
    setMode,
    setEmote,
    restoreMode,
    resetBattleState,
    setPosition,
    setCharacter,
  } = usePlayerOperations({
    setPlayer,
    playerModeRef,
    previousModeRef,
    setCurrentMap,
    setCurrentHeightMap,
    setPlayerClass,
    battleCollisionRef,
    blockedTilesRef,
    toggleInventory,
    toggleNavbar,
  });

  useEffect(() => {
    if (player.mode !== "explore") clearAllIntervals();
  }, [player.mode, clearAllIntervals]);

  useEffect(() => {
    registerModeHandlers({ restoreMode, setMode });
  }, [registerModeHandlers, restoreMode, setMode]);

  const { getEquippedInfo } = useEquipment();

  useEffect(() => {
    const equippedPet = getEquippedInfo(player.character, "pet");
    const isMounted =
      equippedPet != null &&
      isMountablePet(equippedPet.id) &&
      !player.petDismounted;
    setPlayer((prev) =>
      prev.hasPeru === isMounted ? prev : { ...prev, hasPeru: isMounted },
    );
  }, [getEquippedInfo, player.character, player.petDismounted, setPlayer]);

  // ── Valores dos contextos ───────────────────────────────────────────

  const stateValue = useMemo(
    () => createStateValue(player, setPlayer, playerClass),
    [player, setPlayer, playerClass],
  );

  const actionsValue = useMemo(
    () => createActionsValue({
      difficulty,
      setDifficulty,

      setPosition,
      setCharacter,

      moveUp,
      moveDown,
      moveLeft,
      moveRight,
      face,
      openInventory,
      openNavbar,

      moveUpBattle,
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
      blockStart,
      blockEnd,
      toggleCrouch,
      attack,
      startAbility,
      dash,
      setPlayerState,

      setMap,
      setHeightMap,
      setMode,
      setEmote,
      restoreMode,
      resetBattleState,
      setBattleCollision,
      setBlockedTiles,

      chooseClass,

      lastBlockPressRef,
      parryTapsRef,
      battleTenacityRef,
      freezeActionsUntilRef,
      specialIntroLockRef,

      forcePunchRef,

      honoredRiseStartRef,
      honoredRiseStartYRef,
      honoredFallRef,
      genkiDamaRiseStartRef,
      genkiDamaRiseStartYRef,
      ematronComboMultiplierRef,
      ematronComboActiveRef,
      ematronComboAirActiveRef,
      ematronComboStepIndexRef,
      basicComboActiveRef,
      basicComboStepIndexRef,

      setTimeScale,
      resetTimeScale,
      timeScaleRef,
    }),
    [
      difficulty,
      setDifficulty,
      setPosition,
      setCharacter,
      moveUp,
      moveDown,
      moveLeft,
      moveRight,
      face,
      openInventory,
      openNavbar,
      moveUpBattle,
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
      blockStart,
      blockEnd,
      toggleCrouch,
      attack,
      startAbility,
      dash,
      setPlayerState,
      setMap,
      setHeightMap,
      setMode,
      setEmote,
      restoreMode,
      resetBattleState,
      setBattleCollision,
      setBlockedTiles,
      chooseClass,
      lastBlockPressRef,
      parryTapsRef,
      battleTenacityRef,
      freezeActionsUntilRef,
      specialIntroLockRef,
      forcePunchRef,
      honoredRiseStartRef,
      honoredRiseStartYRef,
      honoredFallRef,
      genkiDamaRiseStartRef,
      genkiDamaRiseStartYRef,
      ematronComboMultiplierRef,
      ematronComboActiveRef,
      ematronComboAirActiveRef,
      ematronComboStepIndexRef,
      basicComboActiveRef,
      basicComboStepIndexRef,
      setTimeScale,
      resetTimeScale,
      timeScaleRef,
    ],
  );

  return (
    <PlayerStateContext.Provider value={stateValue}>
      <PlayerActionsContext.Provider value={actionsValue}>
        {children}
      </PlayerActionsContext.Provider>
    </PlayerStateContext.Provider>
  );
}
