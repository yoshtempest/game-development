import { MageElementButton } from "@/components/Game/Battle/Buttons/Mage/Element";
import { isMageCharacter } from "@/data/characters/mage/elements";
import type { AbilityGroupProps } from "./types";

/** Botões dos magos (Camy Kaze e Levi). */
export function MageGroup({
  scene,
  abilitySlotsRef,
  controlsDisabled,
}: AbilityGroupProps) {
  const { player, mageElements } = scene;
  if (!isMageCharacter(player.character)) return null;

  abilitySlotsRef.current.push({
    click: mageElements.openSelector,
    disabled: controlsDisabled,
    hold: false,
    label: "O seletor de elementos",
  });

  return (
    <MageElementButton
      elements={mageElements.elements}
      disabled={controlsDisabled}
      onClick={mageElements.openSelector}
    />
  );
}
