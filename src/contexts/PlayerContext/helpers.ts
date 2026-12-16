import type {
  PlayerActionsContextType,
  PlayerStateContextType,
} from "./types";

import { BATTLE_DEFAULT_STATE } from "@/gameRules/battle/defaultState";
import { CHARACTER_KEY, PLAYER_CLASS_KEY } from "@/data/storageKeys";
import { slotKey } from "@/services/save/slotManager";
import { isCharacter } from "@/data/characters/list";

/**
 * Estado inicial do jogador. O personagem vem do save do slot ativo; um nome
 * inválido (save antigo ou corrompido) cai no padrão em vez de quebrar a cena.
 */
export function createInitialPlayer(): Player {
  const savedCharacter = localStorage.getItem(slotKey(CHARACTER_KEY));
  return {
    gridX: 6,
    gridY: 11,
    height: 0,
    direction: "up",
    character: isCharacter(savedCharacter) ? savedCharacter : "marshadow",
    ...BATTLE_DEFAULT_STATE,
    mode: "explore",
  };
}

/** Classe persistida no slot, com validação explícita do valor salvo. */
export function readInitialPlayerClass(): PlayerClass {
  const saved = localStorage.getItem(slotKey(PLAYER_CLASS_KEY));
  if (saved === "fracote" || saved === "idiota" || saved === "amostradinho")
    return saved;
  return null;
}

export function createStateValue(
  player: Player,
  setPlayer: React.Dispatch<React.SetStateAction<Player>>,
  playerClass: PlayerClass,
): PlayerStateContextType {
  return { player, setPlayer, playerClass };
}

/**
 * Monta o value do contexto de ações. Mantido como função pura para que o
 * `useMemo` do provider só dependa das referências já estáveis — o formato do
 * objeto é idêntico ao de `PlayerActionsContextType`.
 */
export function createActionsValue(
  value: PlayerActionsContextType,
): PlayerActionsContextType {
  return {
    difficulty: value.difficulty,
    setDifficulty: value.setDifficulty,

    setPosition: value.setPosition,
    setCharacter: value.setCharacter,

    moveUp: value.moveUp,
    moveDown: value.moveDown,
    moveLeft: value.moveLeft,
    moveRight: value.moveRight,
    face: value.face,
    openInventory: value.openInventory,
    openNavbar: value.openNavbar,

    moveUpBattle: value.moveUpBattle,
    startMoveLeft: value.startMoveLeft,
    stopMoveLeft: value.stopMoveLeft,
    startMoveRight: value.startMoveRight,
    stopMoveRight: value.stopMoveRight,
    startMoveUpExplore: value.startMoveUpExplore,
    stopMoveUpExplore: value.stopMoveUpExplore,
    startMoveDownExplore: value.startMoveDownExplore,
    stopMoveDownExplore: value.stopMoveDownExplore,
    startMoveLeftExplore: value.startMoveLeftExplore,
    stopMoveLeftExplore: value.stopMoveLeftExplore,
    startMoveRightExplore: value.startMoveRightExplore,
    stopMoveRightExplore: value.stopMoveRightExplore,
    blockStart: value.blockStart,
    blockEnd: value.blockEnd,
    toggleCrouch: value.toggleCrouch,
    attack: value.attack,
    startAbility: value.startAbility,
    dash: value.dash,
    setPlayerState: value.setPlayerState,

    setMap: value.setMap,
    setHeightMap: value.setHeightMap,
    setMode: value.setMode,
    setEmote: value.setEmote,
    restoreMode: value.restoreMode,
    resetBattleState: value.resetBattleState,
    setBattleCollision: value.setBattleCollision,
    setBlockedTiles: value.setBlockedTiles,

    chooseClass: value.chooseClass,

    lastBlockPressRef: value.lastBlockPressRef,
    lastAttackPressRef: value.lastAttackPressRef,
    battleTenacityRef: value.battleTenacityRef,
    freezeActionsUntilRef: value.freezeActionsUntilRef,
    specialIntroLockRef: value.specialIntroLockRef,

    forcePunchRef: value.forcePunchRef,

    honoredRiseStartRef: value.honoredRiseStartRef,
    honoredRiseStartYRef: value.honoredRiseStartYRef,
    honoredFallRef: value.honoredFallRef,
    genkiDamaRiseStartRef: value.genkiDamaRiseStartRef,
    genkiDamaRiseStartYRef: value.genkiDamaRiseStartYRef,
    ematronComboMultiplierRef: value.ematronComboMultiplierRef,
    ematronComboActiveRef: value.ematronComboActiveRef,
    ematronComboAirActiveRef: value.ematronComboAirActiveRef,
    ematronComboStepIndexRef: value.ematronComboStepIndexRef,
    basicComboActiveRef: value.basicComboActiveRef,
    basicComboStepIndexRef: value.basicComboStepIndexRef,

    setTimeScale: value.setTimeScale,
    resetTimeScale: value.resetTimeScale,
    timeScaleRef: value.timeScaleRef,
  };
}
