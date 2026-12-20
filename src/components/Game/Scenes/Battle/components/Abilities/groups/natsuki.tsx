import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";
import {
  CURSED_ENERGY_HEAL_RATIO,
  BLINK_ENERGY_COST,
  DIVERGENT_FIST_COST,
  sphereEnergyCost,
} from "@/gameRules/battle/cursedEnergy";
import { CursedEnergyButton } from "@/components/Game/Battle/Buttons/Natsuki/CursedEnergy";
import { BlinkButton } from "@/components/Game/Battle/Buttons/Natsuki/Blink";
import { DivergentFistButton } from "@/components/Game/Battle/Buttons/Natsuki/DivergentFist";
import { SphereJunction } from "@/components/Game/Battle/Buttons/Natsuki/SphereJunction";
import type { AbilityGroupProps } from "./types";

/** Botões do Natsuki: esferas, Punho Divergente e Blink/Conversão. */
export function NatsukiGroup({
  scene,
  abilitySlotsRef,
  controlsDisabled,
  isLocked,
  battleMana,
}: AbilityGroupProps) {
  const {
    player,
    battle,
    sphere,
    bluePress,
    blueUsable,
    redPress,
    redUsable,
    purplePress,
    purpleUsable,
    activateDivergentFist,
    divergentFistActive,
    blink,
    convertCursedEnergy,
    honoredOneActive,
  } = scene;
  if (player.character !== "natsuki") return null;

  /** Motivo específico das esferas vermelha/roxa (custo em % da energia). */
  function getSphereBlockedReason(
    variant: "red" | "purple",
  ): string | undefined {
    if (sphere != null) return "Já existe uma esfera em campo.";
    if (battleMana == null) return undefined;
    const cost = sphereEnergyCost(variant, battleMana.playerMaxMana);
    const label = variant === "red" ? "Esfera Vermelha" : "Esfera Roxa";
    return `${label} custa ${cost} de Energia Amaldiçoada; você tem ${Math.floor(battleMana.playerMana)}.`;
  }

  // As três esferas nascem no mesmo marco de nível; exigir as três evita uma
  // SphereJunction pela metade (o gesto de fusão precisa dos dois botões para
  // arrastar um sobre o outro).
  const spheresUnlocked =
    !isLocked("blueSphere") &&
    !isLocked("redSphere") &&
    !isLocked("purpleSphere");

  if (spheresUnlocked) {
    if (sphere?.variant === "purple") {
      abilitySlotsRef.current.push({
        click: purplePress,
        disabled: controlsDisabled || !purpleUsable,
        hold: false,
        abilityId: "purpleSphere",
        reason: getSphereBlockedReason("purple"),
      });
    } else {
      abilitySlotsRef.current.push({
        click: bluePress,
        disabled: controlsDisabled || !blueUsable,
        hold: false,
        abilityId: "blueSphere",
        reason: sphere != null ? "Já existe uma esfera em campo." : undefined,
      });
      abilitySlotsRef.current.push({
        click: redPress,
        disabled: controlsDisabled || !redUsable,
        hold: false,
        abilityId: "redSphere",
        reason: getSphereBlockedReason("red"),
      });
    }
  }

  const divergentFistUnlocked = !isLocked("divergentFist");
  if (divergentFistUnlocked) {
    abilitySlotsRef.current.push({
      click: activateDivergentFist,
      disabled:
        controlsDisabled ||
        (battleMana?.playerMana ?? 0) < DIVERGENT_FIST_COST,
      hold: false,
      abilityId: "divergentFist",
    });
  }

  const switchAbilityId = honoredOneActive
    ? "blink"
    : "cursedEnergyConversion";
  const switchAbilityUnlocked = !isLocked(switchAbilityId);
  const blinkOrCursedDisabled = honoredOneActive
    ? controlsDisabled ||
      ALL_PREDICATES.isNatsukiDomain(player.state) ||
      (battleMana?.playerMana ?? 0) < BLINK_ENERGY_COST
    : controlsDisabled ||
      (battleMana?.playerMana ?? 0) < CURSED_ENERGY_HEAL_RATIO ||
      battle.playerHP >= battle.playerMaxHp;
  if (switchAbilityUnlocked) {
    abilitySlotsRef.current.push({
      click: honoredOneActive ? blink : convertCursedEnergy,
      disabled: blinkOrCursedDisabled,
      hold: false,
      abilityId: switchAbilityId,
      reason:
        !honoredOneActive &&
        battle.playerHP < battle.playerMaxHp &&
        (battleMana?.playerMana ?? 0) < CURSED_ENERGY_HEAL_RATIO
          ? `A conversão precisa de ${CURSED_ENERGY_HEAL_RATIO} de Energia Amaldiçoada.`
          : undefined,
    });
  }

  return (
    <>
      {spheresUnlocked && (
        <SphereJunction
          blueActive={
            sphere?.variant === "blue" && sphere.phase !== "dismissing"
          }
          blueDisabled={controlsDisabled || !blueUsable}
          redDisabled={controlsDisabled || !redUsable}
          purpleActive={sphere?.variant === "purple"}
          purpleDisabled={controlsDisabled || !purpleUsable}
          onBlue={bluePress}
          onRed={redPress}
          onPurple={purplePress}
        />
      )}
      {divergentFistUnlocked && (
        <DivergentFistButton
          energy={battleMana?.playerMana ?? 0}
          active={divergentFistActive}
          disabled={
            controlsDisabled ||
            (battleMana?.playerMana ?? 0) < DIVERGENT_FIST_COST
          }
          onClick={activateDivergentFist}
        />
      )}
      {switchAbilityUnlocked &&
        (honoredOneActive ? (
          <BlinkButton
            disabled={
              controlsDisabled ||
              ALL_PREDICATES.isNatsukiDomain(player.state) ||
              (battleMana?.playerMana ?? 0) < BLINK_ENERGY_COST
            }
            onClick={blink}
          />
        ) : (
          <CursedEnergyButton
            energy={battleMana?.playerMana ?? 0}
            energyMax={battleMana?.playerMaxMana ?? 100}
            disabled={
              controlsDisabled ||
              (battleMana?.playerMana ?? 0) < CURSED_ENERGY_HEAL_RATIO ||
              battle.playerHP >= battle.playerMaxHp
            }
            onClick={convertCursedEnergy}
          />
        ))}
    </>
  );
}
