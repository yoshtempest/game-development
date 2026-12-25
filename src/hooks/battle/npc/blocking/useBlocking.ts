import type { HandleBlockingParams } from "./types";
import type { VampirismSource } from "@/gameRules/battle/vampirism/applyVampirism";
import {
  NPC_BLOCK_COOLDOWN,
  NPC_GUARD_BREAK_COOLDOWN,
  NPC_RECENT_BLOCK_COOLDOWN,
} from "@/data/cooldowns";
import { THREE_HUNDRED_MS } from "@/data/ms";
import { PARRY_STAGGER_MS, PARRY_TEXT } from "@/gameRules/battle/parry";
import { readParry } from "@/hooks/battle/npc/readParry";
import { applyGuardBreak } from "@/hooks/battle/npc/apply/applyGuardBreak";
import { applyDesperateBlock } from "@/hooks/battle/npc/apply/applyDesperateBlock";
import { applyHitstop } from "@/gameRules/battle/time";
import { getShieldSide } from "@/gameRules/battle/characters/babidi/babidiShield";

/** Fracão mínima do gauge (%) para o NPC tentar bloquear o jogador. */
export const NPC_BLOCK_MIN_PCT = 0.1;

/** Time que o NPC fica na pose de "block" após absorver um golpe. */
export const NPC_BLOCK_HOLD_MS = THREE_HUNDRED_MS;

export type NpcBlockResult =
  { blocked: false } | { blocked: true; remainingDamage: number };

/**
 * Chamado antes de o dano do jogador ser aplicado no NPC. Recebe um getter
 * do dano real do golpe (computado sob demanda) e decide se o NPC bloqueia.
 *
 * `source` distingue o ataque básico (`"basic"`) do resto: passivas do NPC
 * que reagem só ao básico (ex.: veneno do Rick Tóxico) leem daqui, porque
 * este é o único gancho comum a todo golpe do jogador antes do dano.
 */
export type OnBeforeNpcHit = (
  getDamage: () => number,
  source?: VampirismSource,
) => NpcBlockResult;

export function handleNpcBlocking({
  dmg,
  isBlocking,
  blockGauge,
  setBlockGauge,
  damagePlayerWithReflect,
  setPlayer,
  spawnDamageRef,
  playerX,
  playerY,
  attackerX,
  timeRef,
  npcStaggerRef,
  npcCooldown,
  lastBlockPressRef,
  parryTapsRef,
  onFullBlock,
  onBlockRef,
  onParry,
  onDamageBlocked,
}: HandleBlockingParams): boolean {
  const now = Date.now();

  const parry = readParry({
    taps: parryTapsRef?.current,
    playerX,
    attackerX,
  });
  if (parry) {
    const staggerMs = PARRY_STAGGER_MS[parry];
    onParry?.(parry, attackerX);
    spawnDamageRef.current?.(
      0,
      playerX,
      playerY - 40,
      PARRY_TEXT[parry],
    );
    timeRef.current = applyHitstop(timeRef.current, 80, now);
    npcStaggerRef.current = now + staggerMs;
    npcCooldown.current = false;
    onFullBlock?.();
    onBlockRef?.current?.(getShieldSide(attackerX, playerX));
    setTimeout(() => (npcCooldown.current = true), staggerMs);
    return true;
  }

  if (isBlocking) {
    if (blockGauge > 0) {
      if (dmg <= blockGauge) {
        setBlockGauge((g) => Math.max(0, g - dmg));
        timeRef.current = applyHitstop(timeRef.current, 60);
        npcStaggerRef.current = Date.now() + 500;
        spawnDamageRef.current?.(0, playerX, playerY - 40, "blocked");
        npcCooldown.current = false;
        onFullBlock?.();
        onDamageBlocked?.(dmg);
        onBlockRef?.current?.(getShieldSide(attackerX, playerX));
        setTimeout(() => (npcCooldown.current = true), NPC_BLOCK_COOLDOWN);
        return true;
      }

      const remaining = dmg - blockGauge;
      setBlockGauge(0);
      applyGuardBreak(
        remaining,
        damagePlayerWithReflect,
        setPlayer,
        spawnDamageRef,
        playerX,
        playerY,
      );
      timeRef.current = applyHitstop(timeRef.current, 80);
      npcCooldown.current = false;
      onBlockRef?.current?.(getShieldSide(attackerX, playerX));
      setTimeout(() => (npcCooldown.current = true), NPC_GUARD_BREAK_COOLDOWN);
      return true;
    }

    const halved = Math.max(1, Math.round(dmg / 2));
    damagePlayerWithReflect(halved);
    spawnDamageRef.current?.(halved, playerX, playerY, "npc");
    timeRef.current = applyHitstop(timeRef.current, 40);
    npcCooldown.current = false;
    onBlockRef?.current?.(getShieldSide(attackerX, playerX));
    setTimeout(() => (npcCooldown.current = true), NPC_BLOCK_COOLDOWN);
    return true;
  }

  // Só o bloqueio atrasado: atacar perto do golpe não pode atordoar ninguém.
  const recentBlock = now - lastBlockPressRef.current < 300;

  if (recentBlock) {
    applyDesperateBlock(
      dmg,
      damagePlayerWithReflect,
      setPlayer,
      spawnDamageRef,
      playerX,
      playerY,
    );
    timeRef.current = applyHitstop(timeRef.current, 60);
    npcCooldown.current = false;
    onBlockRef?.current?.(getShieldSide(attackerX, playerX));
    setTimeout(() => (npcCooldown.current = true), NPC_RECENT_BLOCK_COOLDOWN);
    return true;
  }

  return false;
}
