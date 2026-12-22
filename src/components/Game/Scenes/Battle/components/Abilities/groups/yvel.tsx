import { YVEL_WEAPON_SWITCH_MANA_COST } from "@/gameRules/battle/mana";
import { WeaponSwitchButton } from "@/components/Game/Battle/Buttons/WeaponSwitch";
import { ThrowWeaponButton } from "@/components/Game/Battle/Buttons/Yvel/ThrowWeapon";
import type { AbilityGroupProps } from "./types";

/** Botões de troca (ou cópia) e de arremesso de arma do Yvel. */
export function YvelGroup({
  scene,
  abilitySlotsRef,
  controlsDisabled,
  isLocked,
  battleMana,
}: AbilityGroupProps) {
  const { player, switchWeapon, yvelWeapon, yvelBladeWorks, yvelThrow } = scene;
  if (player.character !== "yvel" || isLocked("weaponSwitch")) return null;

  const weaponSwitchDisabled =
    controlsDisabled ||
    (!yvelBladeWorks.active &&
      yvelWeapon !== undefined &&
      battleMana != null &&
      battleMana.playerMana < YVEL_WEAPON_SWITCH_MANA_COST);
  abilitySlotsRef.current.push({
    click: switchWeapon,
    disabled: weaponSwitchDisabled,
    hold: false,
    abilityId: "weaponSwitch",
  });

  const throwUnlocked = !isLocked("throwWeapon");
  const throwDisabled = controlsDisabled || !yvelThrow.usable;
  if (throwUnlocked) {
    abilitySlotsRef.current.push({
      click: yvelThrow.press,
      disabled: throwDisabled,
      hold: false,
      abilityId: "throwWeapon",
      remaining: yvelThrow.remaining,
      reason: yvelWeapon ? undefined : "Você precisa estar segurando uma arma",
    });
  }

  return (
    <>
      <WeaponSwitchButton
        weapon={yvelWeapon}
        disabled={weaponSwitchDisabled}
        onClick={switchWeapon}
      />
      {throwUnlocked && (
        <ThrowWeaponButton
          ready={yvelThrow.remaining <= 0}
          remaining={yvelThrow.remaining}
          disabled={throwDisabled}
          onClick={yvelThrow.press}
        />
      )}
    </>
  );
}
