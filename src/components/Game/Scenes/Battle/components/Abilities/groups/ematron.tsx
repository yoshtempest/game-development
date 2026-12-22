import { EmatronCloneButton } from "@/components/Game/Battle/Buttons/Ematron/Clone";
import { EmatronGenkiDamaButton } from "@/components/Game/Battle/Buttons/Ematron/GenkiDama";
import { EmatronKamehamehaButton } from "@/components/Game/Battle/Buttons/Ematron/Kamehameha";
import type { AbilityGroupProps } from "./types";

/** Botões do Ematron: clone, Genki Dama e Kamehameha. */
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
    genkiDamaPress,
    genkiDamaRelease,
    genkiDamaUsable,
    kamehamehaPress,
    kamehamehaUsable,
  } = scene;
  if (player.character !== "ematron") return null;

  const cloneUnlocked = !isLocked("clone");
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
