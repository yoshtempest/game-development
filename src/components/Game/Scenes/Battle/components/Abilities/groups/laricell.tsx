import { StackExplosionButton } from "@/components/Game/Battle/Buttons/Laricell/StackExplosion";
import { IceWallButton } from "@/components/Game/Battle/Buttons/Laricell/IceWall";
import { ExplodingEarringsButton } from "@/components/Game/Battle/Buttons/Laricell/ExplodingEarrings";
import { SmokeBombButton } from "@/components/Game/Battle/Buttons/Laricell/SmokeBomb";
import { VampireFormButton } from "@/components/Game/Battle/Buttons/Laricell/VampireForm";
import { VampireBiteButton } from "@/components/Game/Battle/Buttons/Laricell/VampireBite";
import type { AbilityGroupProps } from "./types";

/** Botões da Laricell: explosão, mordida vampiresca e habilidades normais. */
export function LaricellGroup({
  scene,
  abilitySlotsRef,
  controlsDisabled,
  isLocked,
}: AbilityGroupProps) {
  const {
    player,
    laricell,
    activeAbilityPress,
    activeAbilityUsable,
    activeAbilityRemaining,
  } = scene;
  if (player.character !== "laricell") return null;

  // Cada habilidade tem o próprio relógio em `laricell.*.remaining`; o de
  // `activeAbility` é só da Explosão de Stacks e usá-lo nos demais botões
  // faria a Parede herdar o cooldown da explosão (e vice-versa).
  const vampireActive = laricell.visual.vampireActive;
  const stackExplosionUnlocked = !isLocked("stackExplosion");
  const vampireBiteUnlocked = !isLocked("vampireBite");
  const normalButtons = [
    { abilityId: "iceWall", state: laricell.iceWall },
    { abilityId: "explodingEarrings", state: laricell.earrings },
    { abilityId: "smokeBomb", state: laricell.smokeBomb },
    { abilityId: "vampireForm", state: laricell.vampireForm },
  ].filter((button) => !isLocked(button.abilityId));

  if (stackExplosionUnlocked) {
    abilitySlotsRef.current.push({
      click: activeAbilityPress,
      disabled: controlsDisabled || !activeAbilityUsable,
      hold: false,
      abilityId: "stackExplosion",
      remaining: activeAbilityRemaining,
    });
  }

  if (vampireActive) {
    // A Mordida substitui A1–A3 enquanto a forma dura (issue #517).
    if (vampireBiteUnlocked) {
      abilitySlotsRef.current.push({
        click: laricell.bite.press,
        disabled: controlsDisabled || !laricell.bite.usable,
        hold: false,
        abilityId: "vampireBite",
        remaining: laricell.bite.remaining,
      });
    }
  } else {
    for (const button of normalButtons) {
      abilitySlotsRef.current.push({
        click: button.state.press,
        disabled: controlsDisabled || !button.state.usable,
        hold: false,
        abilityId: button.abilityId,
        remaining: button.state.remaining,
      });
    }
  }

  return (
    <>
      {stackExplosionUnlocked && (
        <StackExplosionButton
          ready={activeAbilityUsable}
          remaining={activeAbilityRemaining}
          disabled={controlsDisabled}
          onClick={activeAbilityPress}
        />
      )}
      {vampireActive ? (
        vampireBiteUnlocked && (
          <VampireBiteButton
            ready={laricell.bite.remaining <= 0}
            remaining={laricell.bite.remaining}
            disabled={controlsDisabled || !laricell.bite.usable}
            onClick={laricell.bite.press}
          />
        )
      ) : (
        <>
          {!isLocked("iceWall") && (
            <IceWallButton
              ready={laricell.iceWall.remaining <= 0}
              remaining={laricell.iceWall.remaining}
              disabled={controlsDisabled || !laricell.iceWall.usable}
              onClick={laricell.iceWall.press}
            />
          )}
          {!isLocked("explodingEarrings") && (
            <ExplodingEarringsButton
              ready={laricell.earrings.remaining <= 0}
              remaining={laricell.earrings.remaining}
              disabled={controlsDisabled || !laricell.earrings.usable}
              onClick={laricell.earrings.press}
            />
          )}
          {!isLocked("smokeBomb") && (
            <SmokeBombButton
              ready={laricell.smokeBomb.remaining <= 0}
              remaining={laricell.smokeBomb.remaining}
              disabled={controlsDisabled || !laricell.smokeBomb.usable}
              onClick={laricell.smokeBomb.press}
            />
          )}
          {!isLocked("vampireForm") && (
            <VampireFormButton
              ready={laricell.vampireForm.remaining <= 0}
              remaining={laricell.vampireForm.remaining}
              disabled={controlsDisabled || !laricell.vampireForm.usable}
              onClick={laricell.vampireForm.press}
            />
          )}
        </>
      )}
    </>
  );
}
