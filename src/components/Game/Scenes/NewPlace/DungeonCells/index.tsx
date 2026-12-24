import { isDungeonCellOpen } from "@/gameRules/dungeon/dungeonProgress";
import { DUNGEON_MONSTERS } from "@/data/scene/dungeon";
import { getEntityZIndex } from "@/utils/entityDepth";
import styles from "./styles.module.css";

type Props = {
  wins: number;
  tileSize: number;
};

/** Grades na frente de quem ainda está trancado e o nível de cada cela. */
export function DungeonCells({ wins, tileSize }: Props) {
  return DUNGEON_MONSTERS.map(({ npcType, level, gridX, gridY }, index) => {
    const isOpen = isDungeonCellOpen(index, wins);
    const isBeaten = index < wins;
    // Mesmo centro do sprite do NPC, que não é o centro do tile.
    const left = gridX * tileSize - 40 + (tileSize * 1.7) / 2;
    return (
      <span key={npcType}>
        {!isOpen && (
          <span
            aria-hidden
            className={styles.bars}
            style={{
              left,
              top: (gridY - 0.6) * tileSize,
              width: tileSize * 1.8,
              height: tileSize * 1.7,
              zIndex: getEntityZIndex(gridY),
            }}
          />
        )}
        <span
          className={`${styles.label} ${isBeaten ? styles.beaten : ""}`}
          style={{ left, top: (gridY - 0.95) * tileSize }}
        >
          {isBeaten ? "Vencido" : `Nv. ${level}`}
        </span>
      </span>
    );
  });
}
