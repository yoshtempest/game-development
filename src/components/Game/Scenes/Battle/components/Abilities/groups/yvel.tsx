import { YVEL_WEAPON_SWITCH_MANA_COST } from "@/gameRules/battle/mana";
import { WeaponSwitchButton } from "@/components/Game/Battle/Buttons/WeaponSwitch";
import type { AbilityGroupProps } from "./types";

/** Botão de troca de arma do Yvel. */
export function YvelGroup({
  scene,
  abilitySlotsRef,
  controlsDisabled,
  isLocked,
  battleMana,
}: AbilityGroupProps) {
  const { player, switchWeapon, yvelWeapon, yvelBladeWorks } = scene;
  if (player.character !== "yvel" || isLocked("weaponSwitch")) return null;

  const weaponSwitchDisabled =
    controlsDisabled ||
    (!yvelBladeWorks.active &&
      battleMana != null &&
      battleMana.playerMana < YVEL_WEAPON_SWITCH_MANA_COST);
  abilitySlotsRef.current.push({
    click: switchWeapon,
    disabled: weaponSwitchDisabled,
    hold: false,
    abilityId: "weaponSwitch",
  });
  return (
    <WeaponSwitchButton
      weapon={yvelWeapon}
      disabled={weaponSwitchDisabled}
      onClick={switchWeapon}
    />
  );
}
