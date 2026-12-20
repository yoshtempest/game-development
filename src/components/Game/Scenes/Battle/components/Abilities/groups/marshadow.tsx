import { VastolordLaserButton } from "@/components/Game/Battle/Buttons/Marshadow/VastolordLaser";
import { AtomicButton } from "@/components/Game/Battle/Buttons/Marshadow/Atomic";
import { GranReyCeroButton } from "@/components/Game/Battle/Buttons/Marshadow/GranReyCero";
import { BankaiButton } from "@/components/Game/Battle/Buttons/Marshadow/Bankai";
import type { AbilityGroupProps } from "./types";

/** Botões do Marshadow; na Forma Vastolord o laser substitui o conjunto base. */
export function MarshadowGroup({
  scene,
  abilitySlotsRef,
  controlsDisabled,
  isLocked,
}: AbilityGroupProps) {
  const {
    player,
    vastolordActive,
    vastolordLaserPress,
    vastolordLaserUsable,
    vastolordLaserStacks,
    atomicPress,
    atomicUsable,
    atomicRemaining,
    granReyCeroPress,
    granReyCeroUsable,
    granReyCeroRemaining,
    bankaiPress,
    bankaiUsable,
    bankaiRemaining,
  } = scene;
  if (player.character !== "marshadow") return null;

  if (vastolordActive) {
    abilitySlotsRef.current.push({
      click: vastolordLaserPress,
      disabled: !vastolordLaserUsable,
      hold: false,
      abilityId: "vastolordLaser",
      reason:
        vastolordLaserStacks <= 0
          ? "O Laser Vastolord está sem cargas — derrote um inimigo na forma para ganhar +1."
          : undefined,
    });
    return (
      <VastolordLaserButton
        charges={vastolordLaserStacks}
        disabled={!vastolordLaserUsable}
        onClick={vastolordLaserPress}
      />
    );
  }

  const atomicUnlocked = !isLocked("iAmAtomic");
  const granReyCeroUnlocked = !isLocked("granReyCero");
  const bankaiUnlocked = !isLocked("bankai");

  if (atomicUnlocked) {
    abilitySlotsRef.current.push({
      click: atomicPress,
      disabled: controlsDisabled || !atomicUsable,
      hold: false,
      abilityId: "iAmAtomic",
      remaining: atomicRemaining,
    });
  }
  if (granReyCeroUnlocked) {
    abilitySlotsRef.current.push({
      click: granReyCeroPress,
      disabled: controlsDisabled || !granReyCeroUsable,
      hold: false,
      abilityId: "granReyCero",
      remaining: granReyCeroRemaining,
    });
  }
  if (bankaiUnlocked) {
    abilitySlotsRef.current.push({
      click: bankaiPress,
      disabled: controlsDisabled || !bankaiUsable,
      hold: false,
      abilityId: "bankai",
      remaining: bankaiRemaining,
    });
  }

  return (
    <>
      {atomicUnlocked && (
        <AtomicButton
          ready={atomicUsable}
          remaining={atomicRemaining}
          disabled={controlsDisabled}
          onClick={atomicPress}
        />
      )}
      {granReyCeroUnlocked && (
        <GranReyCeroButton
          ready={granReyCeroUsable}
          remaining={granReyCeroRemaining}
          disabled={controlsDisabled}
          onClick={granReyCeroPress}
        />
      )}
      {bankaiUnlocked && (
        <BankaiButton
          ready={bankaiUsable}
          remaining={bankaiRemaining}
          disabled={controlsDisabled}
          onClick={bankaiPress}
        />
      )}
    </>
  );
}
