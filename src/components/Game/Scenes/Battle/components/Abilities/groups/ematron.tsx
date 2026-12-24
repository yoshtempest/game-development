import { EmatronCloneButton } from "@/components/Game/Battle/Buttons/Ematron/Clone";
import {
  EmatronKaiokenButton,
  EmatronSsjButton,
} from "@/components/Game/Battle/Buttons/Ematron/Forms";
import { EmatronGenkiDamaButton } from "@/components/Game/Battle/Buttons/Ematron/GenkiDama";
import { EmatronKamehamehaButton } from "@/components/Game/Battle/Buttons/Ematron/Kamehameha";
import type { AbilityGroupProps } from "./types";

/** Botões do Ematron: clone, Genki Dama, Kamehameha, Super Saiyajin e Kaioken. */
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
    ematronForms,
  } = scene;
  if (player.character !== "ematron") return null;

  const cloneUnlocked = !isLocked("clone");
  const genkiDamaUnlocked = !isLocked("genkiDama");
  const kamehamehaUnlocked = !isLocked("kamehameha");
  const ssjUnlocked = !isLocked("ssj");
  const kaiokenUnlocked = !isLocked("kaioken");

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
  if (ssjUnlocked) {
    abilitySlotsRef.current.push({
      click: ematronForms.ssjPress,
      disabled: controlsDisabled || !ematronForms.ssjUsable,
      hold: false,
      abilityId: "ssj",
      remaining: ematronForms.ssjRemaining,
    });
  }
  if (kaiokenUnlocked) {
    abilitySlotsRef.current.push({
      click: ematronForms.kaiokenPress,
      disabled: controlsDisabled || !ematronForms.kaiokenUsable,
      hold: false,
      abilityId: "kaioken",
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
      {ssjUnlocked && (
        <EmatronSsjButton api={ematronForms} disabled={controlsDisabled} />
      )}
      {kaiokenUnlocked && (
        <EmatronKaiokenButton api={ematronForms} disabled={controlsDisabled} />
      )}
    </>
  );
}
