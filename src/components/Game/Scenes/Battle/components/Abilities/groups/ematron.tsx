import { EmatronCloneButton } from "@/components/Game/Battle/Buttons/Ematron/Clone";
import { EmatronKiChargeButton } from "@/components/Game/Battle/Buttons/Ematron/KiCharge";
import { EmatronGenkiDamaButton } from "@/components/Game/Battle/Buttons/Ematron/GenkiDama";
import { EmatronKamehamehaButton } from "@/components/Game/Battle/Buttons/Ematron/Kamehameha";
import type { AbilityGroupProps } from "./types";

/** Botões do Ematron: clone, carga de Ki, Genki Dama e Kamehameha. */
export function EmatronGroup({
  scene,
  abilitySlotsRef,
  controlsDisabled,
  isLocked,
  battleMana,
}: AbilityGroupProps) {
  const {
    player,
    clonePress,
    cloneRelease,
    cloneUsable,
    kiChargePress,
    kiChargeRelease,
    kiChargeUsable,
    genkiDamaPress,
    genkiDamaRelease,
    genkiDamaUsable,
    kamehamehaPress,
    kamehamehaUsable,
  } = scene;
  if (player.character !== "ematron") return null;

  const cloneUnlocked = !isLocked("clone");
  const kiChargeUnlocked = !isLocked("kiCharge");
  const genkiDamaUnlocked = !isLocked("genkiDama");
  const kamehamehaUnlocked = !isLocked("kamehameha");

  if (cloneUnlocked) {
    abilitySlotsRef.current.push({
      press: clonePress,
      release: cloneRelease,
      disabled: controlsDisabled || !cloneUsable,
      hold: true,
      abilityId: "clone",
    });
  }
  if (kiChargeUnlocked) {
    abilitySlotsRef.current.push({
      press: kiChargePress,
      release: kiChargeRelease,
      disabled: controlsDisabled || !kiChargeUsable,
      hold: true,
      abilityId: "kiCharge",
    });
  }
  if (genkiDamaUnlocked) {
    abilitySlotsRef.current.push({
      press: genkiDamaPress,
      release: genkiDamaRelease,
      disabled: controlsDisabled || !genkiDamaUsable,
      hold: true,
      abilityId: "genkiDama",
    });
  }
  if (kamehamehaUnlocked) {
    abilitySlotsRef.current.push({
      click: kamehamehaPress,
      disabled: controlsDisabled || !kamehamehaUsable,
      hold: false,
      abilityId: "kamehameha",
    });
  }

  return (
    <>
      {cloneUnlocked && (
        <EmatronCloneButton
          energy={battleMana?.playerMana ?? 0}
          disabled={controlsDisabled || !cloneUsable}
          onPress={clonePress}
          onRelease={cloneRelease}
        />
      )}
      {kiChargeUnlocked && (
        <EmatronKiChargeButton
          energy={battleMana?.playerMana ?? 0}
          energyMax={battleMana?.playerMaxMana ?? 100}
          disabled={controlsDisabled || !kiChargeUsable}
          onPress={kiChargePress}
          onRelease={kiChargeRelease}
        />
      )}
      {genkiDamaUnlocked && (
        <EmatronGenkiDamaButton
          energy={battleMana?.playerMana ?? 0}
          disabled={controlsDisabled || !genkiDamaUsable}
          onPress={genkiDamaPress}
          onRelease={genkiDamaRelease}
        />
      )}
      {kamehamehaUnlocked && (
        <EmatronKamehamehaButton
          disabled={controlsDisabled || !kamehamehaUsable}
          onClick={kamehamehaPress}
        />
      )}
    </>
  );
}
