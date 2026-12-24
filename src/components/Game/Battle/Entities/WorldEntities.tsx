import { DeiseDashAfterimage } from "@/components/Game/Battle/Effects/DeiseDashAfterimage";
import { Coffin } from "./Coffin";
import { Laser } from "./Maugrelo/Laser";
import { GroundPaper } from "./Maugrelo/GroundPaper";
import { StuckPapers } from "./Maugrelo/StuckPapers";
import { MainNpc } from "./MainNpc";
import { NpcArena } from "./NpcArena";
import { MIRROR_NPC } from "@/utils/npc/mirrorSprite";
import { NpcProjectile } from "./Projectiles/NpcProjectile";
import { Summon } from "./Summon";
import type { BattleEntitiesProps } from "./types";

type Props = BattleEntitiesProps & {
  activeBombIds: Set<string>;
  battleScaleX: number;
  battleScaleY: number;
};

/** NPC principal, projéteis e efeitos de arena (camada local). */
export function BattleWorldEntities({
  npc,
  player,
  battle,
  npcType,
  TILE_SIZE,
  isAlfa = false,
  hideMainNpc = false,
  cutInEnemie = null,
  npcBleeding = false,
  npcAshes = false,
  purpleHole = false,
  npcOutroResult = null,
  activeBombIds,
  battleScaleX,
  battleScaleY,
  coffins,
  summons,
}: Props) {
  return (
    <>
      <MainNpc
        x={npc.x}
        y={npc.y}
        TILE_SIZE={TILE_SIZE}
        npcType={npcType}
        state={npc.state}
        direction={npc.direction}
        battle={battle}
        isHidden={hideMainNpc || activeBombIds.has("main")}
        isUnderground={npc.hidden ?? false}
        isAlfa={isAlfa}
        trait={npc.trait}
        scale={npc.scale}
        cutInEnemie={cutInEnemie}
        npcBleeding={npcBleeding}
        ashes={npcAshes}
        purpleHole={purpleHole}
        pushCount={npc.pushCount}
        outroResult={npcOutroResult}
        mirrorCharacter={
          npcType === MIRROR_NPC ? player.character : undefined
        }
      />

      <NpcProjectile
        projectiles={npc.projectiles}
        groundY={player.y}
        hiddenIds={activeBombIds}
      />

      {npc.ai?.deise?.dashState === "dashing" && (
        <DeiseDashAfterimage
          npcX={npc.x}
          npcY={npc.y}
          direction={npc.direction}
          npcType={npcType}
          npcPhase={battle.npcPhase}
          TILE_SIZE={TILE_SIZE}
        />
      )}

      <GroundPaper
        papers={npc.groundPapers}
        flyingPaper={npc.flyingPaper}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
      />

      <StuckPapers
        papers={npc.stuckPapers}
        playerX={player.x}
        playerY={player.y}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
      />

      <Laser
        laser={npc.laser}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
      />

      {/* Luta decidida: o que o NPC pôs em cena some com ele. */}
      <NpcArena
        arena={npcOutroResult ? undefined : npc.ai?.arena}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
      />

      <Coffin
        coffins={coffins}
        TILE_SIZE={TILE_SIZE}
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
      />

      <Summon
        summons={summons}
        hiddenIds={activeBombIds}
        TILE_SIZE={TILE_SIZE}
      />
    </>
  );
}
