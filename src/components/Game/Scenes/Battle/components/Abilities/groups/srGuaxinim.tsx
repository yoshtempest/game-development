import { AirBubbleButton } from "@/components/Game/Battle/Buttons/SrGuaxinim/AirBubble";
import { BombKartButton } from "@/components/Game/Battle/Buttons/SrGuaxinim/BombKart";
import { KillerQueenButton } from "@/components/Game/Battle/Buttons/SrGuaxinim/KillerQueen";
import type { AbilityGroupProps } from "./types";

/** Botões da Killer Queen, do carrinho-bomba e da bolha explosiva do Sr. Guaxinim. */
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
    airBubble,
  } = scene;
  if (player.character !== "srGuaxinim") return null;

  const killerQueenUnlocked = !isLocked("killerQueen");
  const bombKartUnlocked = !isLocked("bombKart");
  const airBubbleUnlocked = !isLocked("airBubble");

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
  if (airBubbleUnlocked) {
    abilitySlotsRef.current.push({
      click: airBubble.press,
      disabled: controlsDisabled || !airBubble.usable,
      hold: false,
      abilityId: "airBubble",
      remaining: airBubble.remaining,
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
      {airBubbleUnlocked && (
        <AirBubbleButton
          ready={airBubble.remaining <= 0}
          remaining={airBubble.remaining}
          isFloating={airBubble.bubble?.phase === "floating"}
          disabled={controlsDisabled || !airBubble.usable}
          onClick={airBubble.press}
        />
      )}
    </>
  );
}
