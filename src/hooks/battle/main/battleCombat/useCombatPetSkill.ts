import { useCallback, useEffect, useRef, useState } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useBattleEntities } from "@/hooks/battle/main/battleEntities/useBattleEntities";
import { getWeaponEnchantment } from "@/gameRules/battle/equipment";
import type { Enchantment } from "@/data/equipment/enchantments";
import { runPetSkill } from "@/gameRules/battle/petSkill/petSkill";
import { usePetProgress } from "@/contexts/Progress/PetProgressContext";
import { getPetAffinityMultiplier } from "@/gameRules/pets/affinity";
import {
  ONE_THOUSAND_FIVE_HUNDRED_MS,
  ONE_THOUSAND_MS,
  TWO_THOUSAND_MS,
} from "@/data/ms";
import type { PetSkillVisual } from "@/hooks/battle/player/pets/petSkill/types";
import type { PetSkillVisualEvent } from "@/gameRules/battle/petSkill/types";
import type { BattleCombatProps } from "@/hooks/battle/main/battleCore/types";
import type { BattleCoreResult } from "./types";

type Params = {
  core: BattleCoreResult;
  props: BattleCombatProps;
  rootDurationMs: ReturnType<typeof useBattleEntities>["rootDurationMs"];
};

/** Habilidade do pet equipado e encantamento da arma: os dois marcam o NPC por tempo. */
export function useCombatPetSkill({ core, props, rootDurationMs }: Params) {
  const {
    getEquippedInfo,
    player,
    executePetSkillRef,
    petSkillDef,
    battle,
    petLevel,
    petStars,
    playerLevel,
    beginCoffinSequence,
    npc,
    summonAlly,
    summons,
    setSummons,
    summonsBleedUntilRef,
    npcRootedUntilRef,
    rootedSummonsUntilRef,
    playSound,
  } = core;
  const { npcType, refs } = props;

  const { getPetAffinity } = usePetProgress();
  const equippedPetInfo = getEquippedInfo(player.character, "pet");
  const petAffinityMultiplier = getPetAffinityMultiplier(
    equippedPetInfo ? getPetAffinity(equippedPetInfo.id).value : 0,
  );

  // Visual da habilidade do pet: a regra só emite o evento, a cena desenha.
  // O timer limpa o estado sozinho e é cancelado no unmount (nada de sprite
  // fantasma atravessando para a próxima batalha).
  const [petSkillVisual, setPetSkillVisual] = useState<PetSkillVisual | null>(
    null,
  );
  const petVisualTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const petVisualNonceRef = useRef(0);

  const showPetSkillVisual = useCallback((event: PetSkillVisualEvent) => {
    petVisualNonceRef.current += 1;
    setPetSkillVisual({ ...event, nonce: petVisualNonceRef.current });
    if (petVisualTimerRef.current) clearTimeout(petVisualTimerRef.current);
    const duration =
      event.kind === "cat"
        ? ONE_THOUSAND_MS
        : event.kind === "tornado"
          ? TWO_THOUSAND_MS
          : ONE_THOUSAND_FIVE_HUNDRED_MS;
    petVisualTimerRef.current = setTimeout(() => {
      setPetSkillVisual(null);
      petVisualTimerRef.current = null;
    }, duration);
  }, []);

  useEffect(() => {
    return () => {
      if (petVisualTimerRef.current) clearTimeout(petVisualTimerRef.current);
    };
  }, []);

  executePetSkillRef.current = (raparigaCatId) => {
    if (!petSkillDef || battle.isEnding.current) return;
    runPetSkill(petSkillDef, {
      raparigaCatId,
      petLevel,
      petStars,
      affinityMultiplier: petAffinityMultiplier,
      playerLevel,
      groundY: player.groundY,
      beginCoffinSequence,
      npcType,
      playerX: player.x,
      playerY: player.y,
      battle,
      spawnDamageRef: refs.spawnDamageRef,
      npc,
      summonAlly,
      triggerJumpAttack: battle.triggerJumpAttack,
      triggerTeleportBite: battle.triggerTeleportBite,
      triggerPetInvoke: battle.triggerPetInvoke,
      applyNpcBleed: battle.applyNpcBleed,
      summons,
      setSummons,
      summonsBleedUntilRef,
      npcRootedUntilRef,
      rootedSummonsUntilRef,
      rootDurationMs,
      playSound,
      npcEnchantUntilRef,
      npcStaggerRef: refs.npcStaggerRef,
      npcPetBlindRef: battle.npcPetBlindRef,
      summonsPetBlindRef: battle.summonsPetBlindRef,
      onVisual: showPetSkillVisual,
    });
  };

  const weaponInfo = getEquippedInfo(player.character, "weapon");
  const weaponEnchantment = weaponInfo
    ? getWeaponEnchantment(weaponInfo.id)
    : null;
  const weaponEnchantmentRef = useLatestRef(weaponEnchantment);

  /** Fim de cada status aplicado pelo encantamento da arma no NPC. */
  const npcEnchantUntilRef = useRef<Record<Enchantment, number>>({
    burn: 0,
    freeze: 0,
    poison: 0,
    bleed: 0,
  });

  return { weaponEnchantmentRef, npcEnchantUntilRef, petSkillVisual };
}
