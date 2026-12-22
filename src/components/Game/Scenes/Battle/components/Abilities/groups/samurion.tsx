import { SAMUEL_GRIMOIRE_STAMINA_COST } from "@/data/characters/samurion/stamina";
import { SAMUEL_WEAPON_LABELS } from "@/data/characters/samurion/grimoire";
import { GenericAbilityButton } from "@/components/Game/Battle/Buttons/GenericAbilityButton";
import type { GutsSkillId } from "@/data/characters/samurion/guts";
import { gutsSkillPath } from "@/utils/paths/characters/samurion/gutsSkillPath";
import type { AbilityGroupProps } from "./types";

const GUTS_SKILL_IMAGES: Record<GutsSkillId, string> = {
  airSlash: gutsSkillPath("airSlash"),
  gutsDash: gutsSkillPath("dash"),
  gutsThrust: gutsSkillPath("thrust"),
};

/** Grimório do Samurion e, com a espada do Guts na mão, as habilidades dela. */
export function SamurionGroup({
  scene,
  abilitySlotsRef,
  controlsDisabled,
  isLocked,
  battleMana,
}: AbilityGroupProps) {
  const { player, grimoirePress, grimoireRemaining, samuelWeapon, gutsSkills } =
    scene;
  if (player.character !== "samurion" || isLocked("grimoire")) return null;

  const grimoireDisabled =
    controlsDisabled ||
    grimoireRemaining > 0 ||
    (battleMana != null &&
      battleMana.playerMana < SAMUEL_GRIMOIRE_STAMINA_COST);
  abilitySlotsRef.current.push({
    click: grimoirePress,
    disabled: grimoireDisabled,
    hold: false,
    abilityId: "grimoire",
    remaining: grimoireRemaining,
  });
  for (const { id, remaining, usable, press } of gutsSkills.buttons) {
    abilitySlotsRef.current.push({
      click: press,
      disabled: controlsDisabled || !usable,
      hold: false,
      abilityId: id,
      remaining,
    });
  }
  return (
    <>
      <GenericAbilityButton
        characterId="samurion"
        abilityId="grimoire"
        label={samuelWeapon ? SAMUEL_WEAPON_LABELS[samuelWeapon] : undefined}
        ready={grimoireRemaining <= 0}
        remaining={grimoireRemaining}
        disabled={grimoireDisabled}
        onClick={grimoirePress}
      />
      {gutsSkills.buttons.map(({ id, remaining, usable, press }) => (
        <GenericAbilityButton
          key={id}
          characterId="samurion"
          abilityId={id}
          background={GUTS_SKILL_IMAGES[id]}
          ready={remaining <= 0}
          remaining={remaining}
          disabled={controlsDisabled || !usable}
          onClick={press}
        />
      ))}
    </>
  );
}
