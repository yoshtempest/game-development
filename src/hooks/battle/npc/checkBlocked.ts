import type { ParryGrade, ParryTaps } from "@/gameRules/battle/parry";
import { isFacingTarget } from "@/gameRules/battle/direction";
import { blocksOmnidirectionally } from "@/gameRules/battle/characters/babidi/babidiShield";
import { handleNpcBlocking } from "./blocking/useBlocking";

import type { BabidiShieldSide } from "@/utils/types/character/babidi";

export function checkBlocked(params: {
  dmg: number;
  character: CharacterId;
  playerState: PlayerState;
  playerBattleDirection: Direction;
  playerX: number;
  playerY: number;
  npcX: number;
  npcY: number;
  blockGauge: number;
  setBlockGauge: React.Dispatch<React.SetStateAction<number>>;
  damagePlayerWithReflect: (damage: number) => void;
  setPlayer: React.Dispatch<React.SetStateAction<Player>>;
  spawnDamageRef: React.RefObject<
    (value: number, x: number, y: number, type: DamageType) => void
  >;
  timeRef: React.RefObject<TimeEffect[]>;
  npcStaggerRef: React.RefObject<number>;
  npcCooldown: React.RefObject<boolean>;
  lastBlockPressRef: React.RefObject<number>;
  parryTapsRef?: React.RefObject<ParryTaps>;
  onFullBlock?: () => void;
  onBlockRef?: React.RefObject<(side?: BabidiShieldSide) => void>;
  onParry?: (grade: ParryGrade, attackerX?: number) => void;
  onDamageBlocked?: (blockedDamage: number) => void;
}): boolean {
  const {
    dmg,
    character,
    playerState,
    playerBattleDirection,
    playerX,
    playerY,
    npcX,
    npcY,
    blockGauge,
    setBlockGauge,
    damagePlayerWithReflect,
    setPlayer,
    spawnDamageRef,
    timeRef,
    npcStaggerRef,
    npcCooldown,
    lastBlockPressRef,
    parryTapsRef,
    onFullBlock,
    onBlockRef,
    onParry,
    onDamageBlocked,
  } = params;

  // O babidi bloqueia os dois lados (Babidi Block); os demais só bloqueiam o
  // golpe quando estão virados para quem ataca.
  const isBlocking =
    playerState === "blocked" &&
    (blocksOmnidirectionally(character) ||
      isFacingTarget(playerX, playerY, npcX, npcY, playerBattleDirection));

  const blocked = handleNpcBlocking({
    dmg,
    isBlocking,
    blockGauge,
    setBlockGauge,
    damagePlayerWithReflect,
    setPlayer,
    spawnDamageRef,
    playerX,
    playerY,
    attackerX: npcX,
    timeRef,
    npcStaggerRef,
    npcCooldown,
    lastBlockPressRef,
    parryTapsRef,
    onFullBlock,
    onBlockRef,
    onParry,
    onDamageBlocked,
  });
  return blocked;
}
