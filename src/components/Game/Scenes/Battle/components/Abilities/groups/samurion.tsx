import { SAMUEL_GRIMOIRE_STAMINA_COST } from "@/data/characters/samurion/stamina";
import { SAMUEL_WEAPON_LABELS } from "@/data/characters/samurion/grimoire";
import { GenericAbilityButton } from "@/components/Game/Battle/Buttons/GenericAbilityButton";
import type { AbilityGroupProps } from "./types";

/** Botão do grimório do Samurion. */
export function SamurionGroup({
  scene,
  abilitySlotsRef,
  controlsDisabled,
  isLocked,
  battleMana,
}: AbilityGroupProps) {
  const { player, grimoirePress, samuelWeapon } = scene;
  if (player.character !== "samurion" || isLocked("grimoire")) return null;

  const grimoireDisabled =
    controlsDisabled ||
    (battleMana != null &&
      battleMana.playerMana < SAMUEL_GRIMOIRE_STAMINA_COST);
  abilitySlotsRef.current.push({
    click: grimoirePress,
    disabled: grimoireDisabled,
    hold: false,
    abilityId: "grimoire",
  });
  return (
    <GenericAbilityButton
      characterId="samurion"
      abilityId="grimoire"
      label={samuelWeapon ? SAMUEL_WEAPON_LABELS[samuelWeapon] : undefined}
      disabled={grimoireDisabled}
      onClick={grimoirePress}
    />
  );
}
