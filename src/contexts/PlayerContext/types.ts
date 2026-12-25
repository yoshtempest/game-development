import type { ParryTaps } from "@/gameRules/battle/parry";
import { createContext } from "react";

import {
  type BlockedTile,
} from "@/gameRules/movement/explore";
import type { CollisionParams } from "@/utils/types/battle/collision";

export type PlayerStateContextType = {
  player: Player;
  setPlayer: React.Dispatch<React.SetStateAction<Player>>;
  playerClass: PlayerClass;
};

/**
 * Ações e refs estáveis: identidade não muda entre renders do provider, então
 * consumidores que só chamam ações não re-renderizam junto com o player.
 */
export type PlayerActionsContextType = {
  difficulty: NpcDifficulty;
  setDifficulty: (difficulty: NpcDifficulty) => void;

  setPosition: (
    x: number,
    y: number,
    direction?: Player["direction"],
    height?: number,
  ) => void;
  setCharacter: (character: Player["character"]) => void;

  moveUp: () => void;
  moveDown: () => void;
  moveLeft: () => void;
  moveRight: () => void;
  /** Vira no lugar (explore). Não move no grid. */
  face: (direction: Direction) => void;
  openInventory: () => void;
  openNavbar: () => void;

  moveUpBattle: () => void;
  startMoveLeft: () => void;
  stopMoveLeft: () => void;
  startMoveRight: () => void;
  stopMoveRight: () => void;
  startMoveUpExplore: () => void;
  stopMoveUpExplore: () => void;
  startMoveDownExplore: () => void;
  stopMoveDownExplore: () => void;
  startMoveLeftExplore: () => void;
  stopMoveLeftExplore: () => void;
  startMoveRightExplore: () => void;
  stopMoveRightExplore: () => void;
  blockStart: () => void;
  blockEnd: () => void;
  toggleCrouch: () => void;
  /** `isLateCounter`: contra-ataque logo após soltar o bloqueio. */
  attack: (isLateCounter?: boolean) => void;
  startAbility: () => void;
  dash: (direction: "left" | "right") => void;
  setPlayerState: (state: PlayerState) => void;

  setMap: (map: number[][]) => void;
  setHeightMap: (heightMap: number[][]) => void;
  setMode: (mode: PlayerMode) => void;
  /** `null` levanta o jogador. Só vale na exploração — em batalha é ignorado. */
  setEmote: (emote: ExploreEmote | null) => void;
  restoreMode: () => void;
  resetBattleState: () => void;
  setBattleCollision: (params: CollisionParams) => void;
  setBlockedTiles: (tiles: BlockedTile[]) => void;

  chooseClass: (cls: PlayerClass) => void;

  lastBlockPressRef: React.RefObject<number>;
  parryTapsRef: React.RefObject<ParryTaps>;
  battleTenacityRef: React.RefObject<number>;
  freezeActionsUntilRef: React.RefObject<number>;
  /**
   * true enquanto o `SpecialIntro` / `DomainExpansionIntro` está na tela.
   * Trava movimento, pulo, dash, bloqueio e ataque do jogador sem mexer no
   * `freezeActionsUntilRef`: a ativação da habilidade, no fim do intro, ainda
   * confere o lock de ação no `canUse` e não pode encontrá-lo armado.
   */
  specialIntroLockRef: React.RefObject<boolean>;

  /** Punho Divergente do natsuki: true força o próximo ataque a ser um soco. */
  forcePunchRef: React.RefObject<boolean>;

  /** Sequência "O Mais Honrado": instante de início da subida (0 = inativa). */
  honoredRiseStartRef: React.RefObject<number>;
  /** Sequência "O Mais Honrado": y do jogador no instante em que ela disparou. */
  honoredRiseStartYRef: React.RefObject<number>;
  /** Sequência "O Mais Honrado": true enquanto o natsuki está caindo (pouso vira idleCrounched). */
  honoredFallRef: React.RefObject<boolean>;

  /** Genki Dama do ematron: instante de início da subida (0 = inativa). */
  genkiDamaRiseStartRef: React.RefObject<number>;
  /** Genki Dama do ematron: y do jogador no instante em que ela disparou. */
  genkiDamaRiseStartYRef: React.RefObject<number>;

  /** Combo do ematron: multiplicador do último step avançado no press. */
  ematronComboMultiplierRef: React.RefObject<number>;
  /** Combo do ematron: true quando o último press avançou o combo. */
  ematronComboActiveRef: React.RefObject<boolean>;
  /** Combo do ematron: true durante a sequência aérea (airKick windup). */
  ematronComboAirActiveRef: React.RefObject<boolean>;
  /** Combo do ematron: índice do último step avançado no press. */
  ematronComboStepIndexRef: React.RefObject<number>;
  /** Combo básico genérico: true quando o último press iniciou um básico do combo. */
  basicComboActiveRef: React.RefObject<boolean>;
  /** Combo básico genérico: índice (em `BASIC_COMBO_STEPS`) do último básico iniciado. */
  basicComboStepIndexRef: React.RefObject<number>;

  setTimeScale: (scale: number) => void;
  resetTimeScale: () => void;
  timeScaleRef: React.RefObject<number>;
};

export type PlayerContextType = PlayerStateContextType & PlayerActionsContextType;

/**
 * Estado que muda com alta frequência (a cada movimento/ataque do player).
 * Quem só lê o player assina este contexto.
 */

export const PlayerStateContext = createContext<PlayerStateContextType | null>(null);
export const PlayerActionsContext = createContext<PlayerActionsContextType | null>(
  null,
);