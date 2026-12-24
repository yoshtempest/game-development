import { ProjectileConstants } from "@/data/projectile";
import { REI_PIU } from "@/data/npc/reiPiu";
import { getViewportSize } from "@/utils/viewport";
import { RoyalPodium } from "./RoyalPodium";
import { NPCBattle } from "@/components/Game/Entities/Npc/Battle";
import type { MainNpcProps } from "./types";

export function MainNpc({
  x,
  y,
  TILE_SIZE,
  npcType,
  state,
  direction,
  battle,
  isHidden,
  isUnderground,
  isAlfa,
  trait,
  scale,
  cutInEnemie = null,
  npcBleeding = false,
  ashes = false,
  purpleHole = false,
  pushCount,
  outroResult = null,
  mirrorCharacter,
}: MainNpcProps) {
  const isOnThrone = npcType === "piupiu" && trait === "untouchable";
  const { width, height } = getViewportSize();
  const scaleX = width / ProjectileConstants.MAP_WIDTH;
  const scaleY = height / ProjectileConstants.MAP_HEIGHT;

  return (
    <>
      {isOnThrone && (
        <RoyalPodium
          left={x * scaleX}
          top={y * scaleY}
          height={REI_PIU.THRONE_HEIGHT_PX * scaleY}
        />
      )}
      <NPCBattle
        x={x}
        y={y}
        TILE_SIZE={TILE_SIZE}
        npcType={npcType}
        state={state}
        direction={direction}
        piercings={battle.piercings}
        isExploding={battle.isExploding}
        isHidden={isHidden}
        isUnderground={isUnderground}
        npcPhase={battle.npcPhase}
        isDying={battle.isNpcDying}
        isAlfa={isAlfa}
        trait={trait}
        scale={scale}
        isEgg={battle.isNpcEgg}
        cutInEnemie={cutInEnemie}
        npcBleeding={npcBleeding}
        ashes={ashes}
        purpleHole={purpleHole}
        hp={battle.npcHP}
        pushCount={pushCount}
        outroResult={outroResult}
        mirrorCharacter={mirrorCharacter}
      />
    </>
  );
}
