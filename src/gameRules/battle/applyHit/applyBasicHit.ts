import { playAttackSound } from "@/utils/audio/playAttackSound";
import { calculateBasicHitDamage } from "./calculateBasicHitDamage";
import { finishHit } from "./finishHit";
import type { BasicHitParams } from "./types";

export function applyBasicHit(params: BasicHitParams) {
  const {
    damage: trueDmg,
    isCrit,
    type: dmgType,
  } = calculateBasicHitDamage(params);

  // Depois da conta: o som depende de o golpe ter sido crítico. Habilidade passa
  // por este mesmo funil, mas o som é só do ataque básico (#853).
  if (params.isBasicAttack) {
    playAttackSound(params.player.character, isCrit);
  }
  navigator.vibrate?.(20);

  if (isCrit && !params.keepPose && params.player.character !== "natsuki")
    params.setPlayer((p) => ({ ...p, state: "crit" }));

  if (isCrit && params.player.character === "natsuki") {
    params.onKokusenRef?.current?.();
    params.onBlackFlashRef?.current?.();
    params.onCriticalPushRef?.current?.();
  }

  params.behavior.onBasicHit({
    damage: trueDmg,
    setNpcHP: params.setNpcHP,
    char: params.char,
    playerClass: params.playerClass,
    setDelicia: params.setDelicia,
    HITS_TO_SPECIAL: params.HITS_TO_SPECIAL,
    setStacks: params.setStacks,
    spawnPiercing: params.spawnPiercing,
    titleDamageBonus: params.titleDamageBonus,
  });

  finishHit(params, trueDmg, dmgType, 60, "basic", params.onAttackRef);

  return trueDmg;
}
