import { useSpecialIntro } from "@/hooks/battle/modals/specialIntro/useSpecialIntro";
import { useBattleDamage } from "@/hooks/battle/main/battleDamage/useBattleDamage";
import { useGranReyCero } from "@/hooks/battle/player/characters/marshadow/granReyCero/useGranReyCero";
import { useNatsukiSpheres } from "@/hooks/battle/player/characters/natsuki/spheres/natsukiSpheres/useNatsukiSpheres";
import { useBabidiDomainExpansion } from "@/hooks/battle/player/characters/babidi/domainExpansion/useBabidiDomainExpansion";
import { useBabidiBombDrop } from "@/hooks/battle/player/characters/babidi/bombDrop/useBombDrop";
import { useBabidiToxicForm } from "@/hooks/battle/player/characters/babidi/toxicForm/useToxicForm";
import {
  BabidiBombDropConstants,
  BabidiToxicFormConstants,
} from "@/data/characters/babidi";
import { getAbilityDamageType } from "@/data/characters/abilities";
import type { BattleCombatProps } from "@/hooks/battle/main/battleCore/types";
import type { RefObject } from "react";
import type { BattleCoreResult } from "./types";

type Params = {
  core: BattleCoreResult;
  props: BattleCombatProps;
  cloneDisabledRef: RefObject<boolean>;
  startSpecialIntro: ReturnType<typeof useSpecialIntro>["startSpecialIntro"];
  onAbilityUsed: (times?: number) => void;
  specialDamageRatio: ReturnType<typeof useBattleDamage>["specialDamageRatio"];
  babidiMachineGamaControl: ReturnType<
    typeof useBabidiDomainExpansion
  >["machineGamaControl"];
  npcEnchantUntilRef: RefObject<
    Record<"bleed" | "burn" | "poison" | "freeze", number>
  >;
  babidiToxicHitRef: RefObject<() => void>;
};

/** Gran Rey Cero, esferas do Natsuki e as habilidades de portal e veneno do Babidi. */
export function useCombatRangedAbilities({
  core,
  props,
  cloneDisabledRef,
  startSpecialIntro,
  onAbilityUsed,
  specialDamageRatio,
  babidiMachineGamaControl,
  npcEnchantUntilRef,
  babidiToxicHitRef,
}: Params) {
  const {
    player,
    setPlayer,
    battle,
    playerClass,
    npc,
    summons,
    setSummons,
    giveSummonRewards,
    freezeActionsUntilRef,
    playSound,
    progress,
    playerProjectileRef,
  } = core;
  const { refs, isPausedRef, isMenuOpenRef, battleManaRef } = props;

  // "Gran Rey Cero" do marshadow ------------------------------------------------
  // Lâmina de 500px que corre por quadro; disponível na forma normal (os
  // sprites ficam em `habilities/granReyCero/`, fora da pasta vastolordForm).
  const {
    effect: granReyCeroEffect,
    press: granReyCeroPress,
    usable: granReyCeroUsable,
    remaining: granReyCeroRemaining,
  } = useGranReyCero({
    player,
    setPlayer,
    char: battle.char,
    playerClass,
    npc,
    summons,
    setSummons,
    setNpcHP: battle.setNpcHP,
    npcArmor: battle.npcArmor,
    vampirism: battle.vampirism,
    playerMaxHp: battle.playerMaxHp,
    setPlayerHP: battle.setPlayerHP,
    giveSummonRewards,
    spawnDamageNumber: battle.spawnDamageNumber,
    registerHitRef: refs.registerHitRef,
    freezeActionsUntilRef,
    isPausedRef,
    isMenuOpenRef,
    battleEndedRef: battle.isEnding,
    disabledRef: cloneDisabledRef,
    startSpecialIntro,
    playSound,
    onUsed: onAbilityUsed,
    cooldownReduction: battle.char.stats.cooldownReduction,
    energy: battle.energy,
    spendEnergy: battle.spendEnergy,
  });

  // Esferas do natsuki (blue/red) ---------------------------------------------
  const natsukiSpheres = useNatsukiSpheres({
    player,
    setPlayer,
    battle,
    npc,
    summons,
    setSummons,
    playerClass,
    progress,
    giveSummonRewards,
    battleManaRef,
    freezeActionsUntilRef,
    timeRef: refs.timeRef,
    refs,
    playSound,
    startSpecialIntro,
    onUsed: onAbilityUsed,
    isPausedRef,
    isMenuOpenRef,
    disabledRef: cloneDisabledRef,
    battleEndedRef: battle.isEnding,
    specialDamageRatio,
    playerProjectileRef,
  });

  // Bomb drop do babidi (Energia Dimensional) --------------------------------
  const bombDrop = useBabidiBombDrop({
    player,
    setPlayer,
    npc: { x: npc.x, y: npc.y },
    battleManaRef,
    freezeActionsUntilRef,
    isPausedRef,
    disabledRef: cloneDisabledRef,
    battleEndedRef: battle.isEnding,
    playSound,
    onHit: () => {
      battle.playerHit(
        BabidiBombDropConstants.DAMAGE_MULTIPLIER,
        true,
        true,
        getAbilityDamageType("dimensionalPortal"),
      );
    },
    onUsed: onAbilityUsed,
    cooldownReduction: battle.char.stats.cooldownReduction,
  });

  // Modo Tóxico do babidi (#438) --------------------------------------------
  const toxicForm = useBabidiToxicForm({
    player,
    battleManaRef,
    freezeActionsUntilRef,
    isPausedRef,
    disabledRef: cloneDisabledRef,
    battleEndedRef: battle.isEnding,
    blocked: babidiMachineGamaControl,
    onUsed: onAbilityUsed,
    onPoison: () => {
      npcEnchantUntilRef.current.poison = Math.max(
        npcEnchantUntilRef.current.poison,
        Date.now() + BabidiToxicFormConstants.POISON_DURATION_MS,
      );
      refs.spawnDamageRef.current?.(0, npc.x, npc.y, "poison");
    },
    cooldownReduction: battle.char.stats.cooldownReduction,
  });
  babidiToxicHitRef.current = toxicForm.onMainBasicHit;

  return {
    natsukiSpheres,
    bombDrop,
    toxicForm,
    granReyCeroEffect,
    granReyCeroPress,
    granReyCeroUsable,
    granReyCeroRemaining,
  };
}
