import type { ComponentProps } from "react";
import { NPC } from "@/components/Game/Entities/Npc";
import { Tombstone } from "@/components/Game/Entities/Tombstone";
import { RemotePlayers } from "@/components/Game/RemotePlayers";
import { Plate } from "@/components/Game/Map/Plate";
import { CutsceneVideo } from "@/components/Game/Map/Cutscene";
import { LootBag } from "@/components/Game/Map/LootBag";
import {
  NpcDialogueBadge,
  QuestArrow,
  QuestNPCBadge,
} from "@/components/Game/Quest/Indicator";
import { getEntityZIndex } from "@/utils/entityDepth";
import { chestPath } from "@/utils/paths";
import { HEIGHT_STEP_OFFSET } from "@/gameRules/movement/levels";
import type { NpcDialogueHint } from "@/hooks/scene/npcDialogueHints/useNpcDialogueHints";
import type { SceneNPCData } from "@/utils/types/maps/exploreScene";
import type { ExploreSceneExtraProps } from "@/components/Game/Scenes/Explore/types";

type ResolvedNpc = Omit<SceneNPCData, "src" | "size"> & {
  src: string;
  size?: number;
};

type Props = {
  resolvedNpcs: ResolvedNpc[];
  encounterNpc: Pick<SceneNPCData, "gridX" | "gridY"> & {
    src: string;
  } | null;
  rickPrime: {
    portalPos: { gridX: number; gridY: number } | null;
    portalSrc: string;
    phase: string;
  };
  tombstones: Array<{
    id: string;
    x: number;
    y: number;
    variant: ComponentProps<typeof Tombstone>["variant"];
  }>;
  fadingIds: string[];
  npcOverlays: ExploreSceneExtraProps["npcOverlays"];
  cutsceneActive: boolean;
  cutscene: SceneCutscene | undefined;
  handleCutsceneEnd: () => void;
  TILE_SIZE: number;
  dialogueHints: readonly NpcDialogueHint[];
  questNpcPositions: ExploreSceneExtraProps["questNpcPositions"];
  questHighlightTiles: ExploreSceneExtraProps["questHighlightTiles"];
  plates: ScenePlateData[];
  itemPickupTiles: ExploreSceneExtraProps["itemPickupTiles"];
  interactionLoot: GroundLoot[];
};

/**
 * Entidades do mapa de exploração: NPCs, portal do Rick Prime, jogadores
 * remotos, lápides, overlays de NPC, cutscene, marcadores de quest, placas,
 * itens no chão e sacos de loot.
 * A ordem dos filhos é a mesma do JSX original (define o empilhamento).
 */
export function ExploreWorldEntities({
  resolvedNpcs,
  encounterNpc,
  rickPrime,
  tombstones,
  fadingIds,
  npcOverlays,
  cutsceneActive,
  cutscene,
  handleCutsceneEnd,
  TILE_SIZE,
  dialogueHints,
  questNpcPositions,
  questHighlightTiles,
  plates,
  itemPickupTiles,
  interactionLoot,
}: Props) {
  return (
    <>
      {resolvedNpcs.map((npc) => (
        <NPC
          // A key sai do `id` quando o NPC declara um: quem anda muda de tile
          // a cada passo e uma key de posição remontaria a imagem, zerando o
          // deslize de `moveMs`.
          key={npc.id ?? `${npc.gridX},${npc.gridY}`}
          {...npc}
          TILE_SIZE={TILE_SIZE}
          fading={
            cutsceneActive &&
            cutscene !== undefined &&
            npc.gridX === cutscene.npcGridX &&
            npc.gridY === cutscene.npcGridY
          }
        />
      ))}

      {encounterNpc && (
        <NPC
          key={`encounter-${encounterNpc.gridX}-${encounterNpc.gridY}`}
          {...encounterNpc}
          TILE_SIZE={TILE_SIZE}
        />
      )}

      {rickPrime.portalPos && rickPrime.phase !== "gone" && (
        <img
          src={rickPrime.portalSrc}
          alt=""
          loading="lazy"
          decoding="async"
          style={{
            position: "absolute",
            width: TILE_SIZE * 1.4,
            height: TILE_SIZE * 1.4,
            left: rickPrime.portalPos.gridX * TILE_SIZE - TILE_SIZE * 0.2,
            top: rickPrime.portalPos.gridY * TILE_SIZE - TILE_SIZE * 0.6,
            zIndex: getEntityZIndex(rickPrime.portalPos.gridY),
            pointerEvents: "none",
            opacity: rickPrime.phase === "entering" ? 0.3 : 1,
            transition: "opacity 300ms ease",
          }}
        />
      )}

      <RemotePlayers TILE_SIZE={TILE_SIZE} />

      {tombstones.map((tombstone) => (
        <Tombstone
          key={tombstone.id}
          gridX={tombstone.x}
          gridY={tombstone.y}
          variant={tombstone.variant}
          TILE_SIZE={TILE_SIZE}
          fading={fadingIds.includes(tombstone.id)}
        />
      ))}

      {npcOverlays?.map((overlay, i) => (
        <div
          key={`overlay-${i}`}
          style={{
            position: "absolute",
            left: overlay.gridX * TILE_SIZE - 40 + (TILE_SIZE * 1.7) / 2,
            top: overlay.gridY * TILE_SIZE - 80,
            zIndex: 10,
            pointerEvents: "none",
          }}
        >
          {overlay.element}
        </div>
      ))}

      {cutsceneActive &&
        cutscene !== undefined &&
        (() => {
          const videoWidth = TILE_SIZE * 2.2;
          const videoHeight = (videoWidth * 9) / 16;
          const npcCenterX =
            cutscene.npcGridX * TILE_SIZE - 40 + (TILE_SIZE * 1.7) / 2;
          const npcCenterY =
            cutscene.npcGridY * TILE_SIZE - 20 + (TILE_SIZE * 1.7) / 2;

          return (
            <div
              style={{
                position: "absolute",
                left: npcCenterX - videoWidth / 2,
                top: npcCenterY - videoHeight / 2,
                zIndex: 30,
                pointerEvents: "none",
              }}
            >
              <CutsceneVideo
                src={cutscene.videoSrc}
                width={videoWidth}
                height={videoHeight}
                onEnded={handleCutsceneEnd}
              />
            </div>
          );
        })()}

      {dialogueHints.map((hint) =>
        // O selo de quest já ocupa o lugar e diz mais do que o de conversa.
        questNpcPositions?.some(
          (pos) => pos.gridX === hint.gridX && pos.gridY === hint.gridY,
        ) ? null : (
          <NpcDialogueBadge
            key={`dialogue-${hint.key}`}
            gridX={hint.gridX}
            gridY={hint.gridY}
            icon={hint.icon}
            TILE_SIZE={TILE_SIZE}
          />
        ),
      )}

      {questNpcPositions?.map((pos) => (
        <QuestNPCBadge
          key={`quest-npc-${pos.gridX}-${pos.gridY}`}
          gridX={pos.gridX}
          gridY={pos.gridY}
          TILE_SIZE={TILE_SIZE}
        />
      ))}

      {questHighlightTiles?.map((tile) => (
        <QuestArrow
          key={`quest-arrow-${tile.x}-${tile.y}`}
          x={tile.x}
          y={tile.y}
          TILE_SIZE={TILE_SIZE}
        />
      ))}

      {plates.map((plate) => (
        <Plate
          key={`plate-${plate.gridX}-${plate.gridY}`}
          {...plate}
          TILE_SIZE={TILE_SIZE}
        />
      ))}

      {itemPickupTiles?.map(
        (tile) =>
          tile.visible && (
            <img
              loading="lazy"
              decoding="async"
              key={`item-${tile.x}-${tile.y}`}
              src={tile.image ?? chestPath("default.webp")}
              alt=""
              style={{
                position: "absolute",
                width: TILE_SIZE * (tile.size ?? 0.7),
                height: TILE_SIZE * (tile.size ?? 0.7),
                left: tile.x * TILE_SIZE,
                top:
                  tile.y * TILE_SIZE * 1.1 -
                  (tile.height ?? 0) * TILE_SIZE * HEIGHT_STEP_OFFSET,
                zIndex: 5,
                pointerEvents: "none",
              }}
            />
          ),
      )}

      {interactionLoot.map((loot) => (
        <LootBag
          key={`lootbag-${loot.x}-${loot.y}`}
          gridX={loot.x}
          gridY={loot.y}
          tileSize={TILE_SIZE}
          items={loot.items}
        />
      ))}
    </>
  );
}
