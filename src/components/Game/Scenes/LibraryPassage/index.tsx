import { NPC } from "@/components/Game/Entities/Npc";
import Talking from "@/components/Game/Interactions/Talking";
import { SmoothCamera } from "@/components/Game/Map/SmoothCamera";
import { useGameLayout } from "@/hooks/game/useGameLayout";
import type { LibraryPassageCutscene } from "@/hooks/scene/libraryPassage/types";
import { LIBRARY_SCENES } from "@/scenes/library";
import { sceneBackgrounds } from "@/data/scene/background";
import styles from "./styles.module.css";

type Props = {
  cutscene: LibraryPassageCutscene;
};

/** Mantém o alvo da câmera dentro do mapa. */
function clampCamera(center: number, view: number, map: number): number {
  return Math.max(0, Math.min(center - view / 2, map - view));
}

/**
 * A biblioteca vista de outra cena (#837): só o mapa e os dois NPCs, por cima da
 * cena atual. O jogador não sai de onde está, então rota, posição e save não
 * mudam.
 */
export function LibraryPassageOverlay({ cutscene }: Props) {
  const scene = LIBRARY_SCENES.one;
  const layout = useGameLayout(scene?.map, scene?.scaleFix);
  const { TILE_SIZE } = layout;

  return (
    <div className={styles.overlay}>
      <SmoothCamera
        TILE_SIZE={TILE_SIZE}
        cols={layout.MAP_COLS}
        rows={layout.MAP_ROWS}
        targetX={clampCamera(
          cutscene.camera.x * TILE_SIZE,
          layout.containerWidth,
          layout.MAP_WIDTH,
        )}
        targetY={clampCamera(
          cutscene.camera.y * TILE_SIZE,
          layout.containerHeight,
          layout.MAP_HEIGHT,
        )}
        backgroundUrl={
          cutscene.open
            ? sceneBackgrounds.LibraryPassageOpened
            : sceneBackgrounds.Library
        }
      >
        {cutscene.npcs.map((npc) => (
          <NPC
            key={npc.id}
            gridX={npc.gridX}
            gridY={npc.gridY}
            src={npc.src as string}
            moveMs={npc.moveMs}
            TILE_SIZE={TILE_SIZE}
          />
        ))}
      </SmoothCamera>

      {cutscene.line && (
        <Talking
          name={cutscene.line.name}
          message={cutscene.line.message}
          src={cutscene.line.src}
          onNext={cutscene.next}
        />
      )}
    </div>
  );
}
