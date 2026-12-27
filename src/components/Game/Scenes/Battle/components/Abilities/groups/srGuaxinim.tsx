import { BombKartButton } from "@/components/Game/Battle/Buttons/SrGuaxinim/BombKart";
import { KillerQueenButton } from "@/components/Game/Battle/Buttons/SrGuaxinim/KillerQueen";
import { StrayCatButton } from "@/components/Game/Battle/Buttons/SrGuaxinim/StrayCat";
import { KILLER_QUEEN_ENERGY_COST } from "@/data/characters/srGuaxinim/srGuaxinim";
import type { AbilityGroupProps } from "./types";

/** Botões da Killer Queen, do carrinho-bomba e da Stray Cat do Sr. Guaxinim. */
export function SrGuaxinimGroup({
  scene,
  abilitySlotsRef,
  controlsDisabled,
  isLocked,
  battleMana,
}: AbilityGroupProps) {
  const {
    player,
    activeAbilityPress,
    activeAbilityUsable,
    activeAbilityRemaining,
    bombKart,
    strayCat,
  } = scene;
  if (player.character !== "srGuaxinim") return null;

  const killerQueenUnlocked = !isLocked("killerQueen");
  const bombKartUnlocked = !isLocked("bombKart");
  const strayCatUnlocked = !isLocked("strayCat");

  // A Killer Queen não passa por `useSkillGuard`, então o bloqueio por falta de
  // Energia espiritual precisa vir daqui para o botão ficar desabilitado e o
  // atalho/toque mostrar o motivo em vez de falhar em silêncio.
  const killerQueenDisabled =
    controlsDisabled ||
    (battleMana != null &&
      battleMana.playerMana < KILLER_QUEEN_ENERGY_COST);

  if (killerQueenUnlocked) {
    abilitySlotsRef.current.push({
      click: activeAbilityPress,
      disabled: killerQueenDisabled || !activeAbilityUsable,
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
  if (strayCatUnlocked) {
    abilitySlotsRef.current.push({
      click: strayCat.press,
      disabled: controlsDisabled || !strayCat.usable,
      hold: false,
      abilityId: "strayCat",
      remaining: strayCat.remaining,
    });
  }

  return (
    <>
      {killerQueenUnlocked && (
        <KillerQueenButton
          ready={activeAbilityUsable}
          remaining={activeAbilityRemaining}
          disabled={killerQueenDisabled}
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
      {strayCatUnlocked && (
        <StrayCatButton
          ready={strayCat.remaining <= 0}
          remaining={strayCat.remaining}
          disabled={controlsDisabled || !strayCat.usable}
          onClick={strayCat.press}
        />
      )}
    </>
  );
}
