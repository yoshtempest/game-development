import { KillerQueenButton } from "@/components/Game/Battle/Buttons/SrGuaxinim/KillerQueen";
import type { AbilityGroupProps } from "./types";

/** Botão da Killer Queen do Sr. Guaxinim. */
export function SrGuaxinimGroup({
  scene,
  abilitySlotsRef,
  controlsDisabled,
  isLocked,
}: AbilityGroupProps) {
  const {
    player,
    activeAbilityPress,
    activeAbilityUsable,
    activeAbilityRemaining,
  } = scene;
  if (player.character !== "srGuaxinim" || isLocked("killerQueen")) return null;

  abilitySlotsRef.current.push({
    click: activeAbilityPress,
    disabled: controlsDisabled || !activeAbilityUsable,
    hold: false,
    abilityId: "killerQueen",
    remaining: activeAbilityRemaining,
  });
  return (
    <KillerQueenButton
      ready={activeAbilityUsable}
      remaining={activeAbilityRemaining}
      disabled={controlsDisabled}
      onClick={activeAbilityPress}
    />
  );
}
