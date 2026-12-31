import { Bomb } from "./Bomb";
import { LootBag } from "./LootBag";
import { SpecialProjectile } from "./Projectiles/SpecialProjectile";
import { NatsukiSphere } from "./Projectiles/NatsukiSphere";
import { KillerQueen } from "./srGuaxinim/KillerQueen";
import { ExtraPunch } from "./srGuaxinim/ExtraPunch";
import { DrikaEffects } from "./Drika";
import type { BattleEntitiesProps } from "./types";

type Props = BattleEntitiesProps & {
  battleScaleX: number;
  battleScaleY: number;
};

/** Projéteis especiais, explosivos, loot e esfera do Natsuki. */
export function BattleExtraEntities({
  player,
  TILE_SIZE,
  PLAYER_SIZE,
  battleScaleX,
  battleScaleY,
  playerProjectile = null,
  killerQueen = null,
  bombTargets = [],
  killerQueenSprite,
  bombSprite,
  explosionSprite,
  extraPunches = [],
  extraPunchSprite,
  layer = "full",
  npcClass = "common",
  lootBags = [],
  sphere = null,
  drikaVisuals = null,
}: Props) {
  return (
    <>
      <KillerQueen
        killerQueen={killerQueen}
        killerQueenSprite={killerQueenSprite}
        PLAYER_SIZE={PLAYER_SIZE}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
      />

      <Bomb
        bombTargets={bombTargets}
        bombSprite={bombSprite}
        explosionSprite={explosionSprite}
        PLAYER_SIZE={PLAYER_SIZE}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
      />

      <ExtraPunch
        extraPunches={extraPunches}
        extraPunchSprite={extraPunchSprite}
        PLAYER_SIZE={PLAYER_SIZE}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
        isFacingLeft={player.battleDirection === "left"}
      />

      <SpecialProjectile
        playerProjectile={playerProjectile}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
      />

      {layer === "full" &&
        lootBags.map((bag) => (
          <LootBag
            key={bag.id}
            bag={bag}
            TILE_SIZE={TILE_SIZE}
            npcClass={npcClass}
          />
        ))}

      <NatsukiSphere
        sphere={sphere ?? null}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
      />

      <DrikaEffects
        visuals={drikaVisuals}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
      />
    </>
  );
}
