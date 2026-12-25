import { tryStrike, type MeleeWindup } from "@/gameRules/npc/meleeWindup";
import type { DamageKind } from "@/utils/types/battle/damageKind";

type MeleeAttackParams = {
  npcX: number;
  npcY: number;
  playerX: number;
  playerY: number;
  range: number;
  cooldown: number;
  lastAttackRef: React.RefObject<number>;
  /** Preparo do golpe: o `meleeWindup` do contexto. */
  windup: MeleeWindup;
  /** Preparo mais curto, só para quem vive da velocidade. */
  windupMs?: number;
  onHit: (multiplier?: number, damageKind?: DamageKind) => void;
  /** Natureza do golpe; o NPC mágico declara aqui em vez de todo melee. */
  damageKind?: DamageKind;
  multiplier?: number;
};

/** Golpe corpo a corpo comum, com preparo. True só quando acerta. */
export function tryMeleeAttack({
  npcX,
  npcY,
  playerX,
  playerY,
  range,
  cooldown,
  lastAttackRef,
  windup,
  windupMs,
  onHit,
  damageKind,
  multiplier,
}: MeleeAttackParams) {
  const landed = tryStrike({
    windup,
    npcX,
    npcY,
    playerX,
    playerY,
    range,
    cooldown,
    lastAttackRef,
    windupMs,
  });
  if (!landed) return false;

  onHit(multiplier, damageKind);

  return true;
}
