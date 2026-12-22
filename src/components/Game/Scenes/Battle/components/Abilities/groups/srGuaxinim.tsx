import { BombKartButton } from "@/components/Game/Battle/Buttons/SrGuaxinim/BombKart";
import { KillerQueenButton } from "@/components/Game/Battle/Buttons/SrGuaxinim/KillerQueen";
import type { AbilityGroupProps } from "./types";

/** Botões da Killer Queen e do carrinho-bomba do Sr. Guaxinim. */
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
    bombKart,
  } = scene;
  if (player.character !== "srGuaxinim") return null;

  const killerQueenUnlocked = !isLocked("killerQueen");
  const bombKartUnlocked = !isLocked("bombKart");

  if (killerQueenUnlocked) {
    abilitySlotsRef.current.push({
      click: activeAbilityPress,
      disabled: controlsDisabled || !activeAbilityUsable,
      hold: false,
      abilityId: "killerQueen",
      remaining: activeAbilityRemaining,
    });
  }
  if (bombKartUnlocked) {
    abilitySlotsRef.current.push({
      click: bombKart.press,
      disabled: controlsDisabled || !bombKart.usable,
      hold: false,
      abilityId: "bombKart",
      remaining: bombKart.remaining,
    });
  }

  return (
    <>
      {killerQueenUnlocked && (
        <KillerQueenButton
          ready={activeAbilityUsable}
          remaining={activeAbilityRemaining}
          disabled={controlsDisabled}
          onClick={activeAbilityPress}
        />
      )}
      {bombKartUnlocked && (
        <BombKartButton
          ready={bombKart.remaining <= 0}
          remaining={bombKart.remaining}
          disabled={controlsDisabled || !bombKart.usable}
          onClick={bombKart.press}
        />
      )}
    </>
  );
}
