import { PetSkillButton } from "@/components/Game/Battle/Buttons/PetSkill";
import { getPetSkillIcon } from "@/data/characters/pets/petSkills";
import type { AbilityGroupProps } from "./types";

/** Botão do pet; o slot só existe enquanto o pet e a skill estão ativos. */
export function PetSkillGroup({
  scene,
  abilitySlotsRef,
  controlsDisabled,
}: AbilityGroupProps) {
  const { petSkill, pet } = scene;
  if (!petSkill || !pet) return null;

  abilitySlotsRef.current.push({
    click: petSkill.trigger,
    disabled: controlsDisabled || !petSkill.ready,
    hold: false,
    label: petSkill.definition.skill.name,
    remaining: petSkill.remaining,
  });
  return (
    <PetSkillButton
      imageUrl={getPetSkillIcon(petSkill.definition, petSkill.nextCatId)}
      ready={petSkill.ready}
      remaining={petSkill.remaining}
      cooldownMs={petSkill.definition.skill.cooldownMs}
      disabled={controlsDisabled}
      onClick={petSkill.trigger}
    />
  );
}
