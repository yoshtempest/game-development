import type { ReactNode } from "react";

import { NameTag } from "@/components/Game/Entities/NameTag";
import { HealAura } from "@/components/Game/HealAura";
import { LevelUpParticles } from "@/components/Game/LevelUpParticles";
import { getEnergyFrames, getEnergyExtras, hasSideEnergyFrames } from "@/data/sprites/energyFrames";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";

import { AtomicHalo } from "./AtomicHalo";
import { BabidiShield } from "./BabidiShield";
import { ChargingKiEffect } from "./ChargingKiEffect";
import { EnergyFlow } from "./EnergyFlow";
import { HealEffect } from "./HealEffect";
import { SrGuaxinimEnergyFlow } from "./SrGuaxinimEnergyFlow";
import { StatusOverlay } from "./StatusOverlay";
import { WeaponSwitchLightning } from "./WeaponSwitchLightning";
import type { getPlayerDimensions } from "./utils/getPlayerDimensions";
import type { PlayerBattleProps } from "./types";

type Props = {
  isChargingKi: boolean;
  scaledDimensions: ReturnType<typeof getPlayerDimensions>;
  sprite: ReactNode;
  character: PlayerBattleProps["character"];
  state: PlayerBattleProps["state"];
  direction: PlayerBattleProps["direction"];
  activeStatuses: NonNullable<PlayerBattleProps["activeStatuses"]>;
  babidiShieldSides: NonNullable<PlayerBattleProps["babidiShieldSides"]>;
  onBabidiShieldEnd: PlayerBattleProps["onBabidiShieldEnd"];
  atomicHalo: boolean;
  nameTag: PlayerBattleProps["nameTag"];
  levelUpParticles: boolean;
  healPulse: number;
  weapon: PlayerBattleProps["weapon"];
};

/** Efeitos sobrepostos ao sprite do jogador dentro da caixa de batalha. */
export function PlayerOverlayEffects({
  isChargingKi,
  scaledDimensions,
  sprite,
  character,
  state,
  direction,
  activeStatuses,
  babidiShieldSides,
  onBabidiShieldEnd,
  atomicHalo,
  nameTag,
  levelUpParticles,
  healPulse,
  weapon,
}: Props) {
  const energyFrames = getEnergyFrames(character);
  const energyExtras = getEnergyExtras(character);

  return (
    <>
      {isChargingKi && (
        <ChargingKiEffect
          width={scaledDimensions.chargingEffectWidth}
          height={scaledDimensions.chargingEffectHeight}
        />
      )}

      {sprite}

      {state === "charging" && energyFrames.length > 0 &&
        (hasSideEnergyFrames(character) ? (
          <SrGuaxinimEnergyFlow
            frames={energyFrames}
            extras={energyExtras}
            direction={direction}
          />
        ) : (
          <EnergyFlow frames={energyFrames} />
        ))}

      {character === "natsuki" && ALL_PREDICATES.isHeal(state) && (
        <HealEffect strong={state === "heal2"} />
      )}

      {healPulse > 0 && <HealAura key={healPulse} />}

      {character === "yvel" && <WeaponSwitchLightning weapon={weapon} />}

      <StatusOverlay statuses={activeStatuses} />

      {/* Bloqueio do babidi: um shield por lado atacado, remontado a cada golpe
          (nonce) para repetir o blink. O `key` por lado+nonce é o que garante
          que dois lados coexistam sem que um roube a animação do outro. */}
      {onBabidiShieldEnd && babidiShieldSides.left > 0 && (
        <BabidiShield
          key={`babidi-shield-left-${babidiShieldSides.left}`}
          side="left"
          nonce={babidiShieldSides.left}
          onEnd={onBabidiShieldEnd}
        />
      )}

      {onBabidiShieldEnd && babidiShieldSides.right > 0 && (
        <BabidiShield
          key={`babidi-shield-right-${babidiShieldSides.right}`}
          side="right"
          nonce={babidiShieldSides.right}
          onEnd={onBabidiShieldEnd}
        />
      )}

      {atomicHalo && character === "marshadow" && <AtomicHalo />}

      {nameTag && <NameTag name={nameTag} />}

      {levelUpParticles && (
        <LevelUpParticles
          character={character}
          size={Math.round(scaledDimensions.height)}
        />
      )}
    </>
  );
}
