import { BabidiClone } from "./Babidi/Clone";
import { FishingNet } from "./Babidi/FishingNet";
import { LaricellEffects } from "./Laricell";
import { PetSkillEffects } from "./PetSkillEffects";
import { BabidiBombDrop } from "./Projectiles/BabidiBombDrop";
import { EnergyProjectile } from "./Projectiles/EnergyProjectile";
import { MissileProjectile } from "./Projectiles/MissileProjectile";
import type { BattleEntitiesProps } from "./types";

type Props = BattleEntitiesProps & {
  battleScaleX: number;
  battleScaleY: number;
};

/** Projéteis e efeitos do Babidi, da Laricell e das habilidades de pet. */
export function BattleBabidiEntities({
  player,
  TILE_SIZE,
  PLAYER_SIZE,
  battleScaleX,
  battleScaleY,
  babidiEnergyProjectiles = [],
  babidiMissileProjectiles = [],
  babidiBombDrop = null,
  fishingNet = null,
  laricellVisual = null,
  petSkillVisual = null,
  babidiClones = [],
}: Props) {
  return (
    <>
      <EnergyProjectile
        projectiles={babidiEnergyProjectiles}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
      />

      <MissileProjectile
        projectiles={babidiMissileProjectiles}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
      />

      <BabidiBombDrop
        visual={babidiBombDrop}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
      />

      <FishingNet
        net={fishingNet}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
      />

      <LaricellEffects
        visual={laricellVisual}
        PLAYER_SIZE={PLAYER_SIZE}
        player={player}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
      />

      <PetSkillEffects
        visual={petSkillVisual}
        player={player}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
        TILE_SIZE={TILE_SIZE}
      />

      {babidiClones.map((clone) => (
        <BabidiClone
          key={clone.id}
          clone={clone}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      ))}
    </>
  );
}
