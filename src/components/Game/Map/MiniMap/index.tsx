import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { MINIMAP_ZOOM_KEY } from "@/data/storageKeys";
import type { SceneNPCData } from "@/utils/types/maps/exploreScene";
import styles from "./styles.module.css";

/**
 * Fatores aplicados à largura da área de jogo (`--game-viewport-width`) para
 * dimensionar a célula. A largura é a mesma referência do grid do cenário,
 * então o minimapa acompanha telas maiores em vez de virar um selo pixelado.
 */
const CELL_SIZE_FACTORS = [0.006, 0.008, 0.01, 0.012, 0.014] as const;
const DEFAULT_CELL_INDEX = 1;
const CELL_SIZE_MIN = "4px";
const CELL_SIZE_MAX = "22px";

type Props = {
  map: number[][];
  tiles?: SceneTile[];
  npcs?: SceneNPCData[];
  player: Pick<Player, "gridX" | "gridY">;
};

function readCellIndex(): number {
  const raw = localStorage.getItem(MINIMAP_ZOOM_KEY);
  const parsed = raw === null ? Number.NaN : Number(raw);
  return Number.isInteger(parsed) &&
    parsed >= 0 &&
    parsed < CELL_SIZE_FACTORS.length
    ? parsed
    : DEFAULT_CELL_INDEX;
}

function cellKey(x: number, y: number): string {
  return `${x},${y}`;
}

/**
 * Mini-mapa persistente do Mapa Escolar (item `jorjao_map`).
 *
 * Mostra o mapa de colisão da cena (paredes), as saídas (`scene.tiles`) e os
 * NPCs declarados, com o jogador por cima. O zoom é preferência de tela e
 * fica no localStorage fora do slot: o mapa aparece em toda cena de
 * exploração depois que o item é obtido.
 */
export function MiniMap({ map, tiles = [], npcs = [], player }: Props) {
  const [cellIndex, setCellIndex] = useState(readCellIndex);

  useEffect(() => {
    localStorage.setItem(MINIMAP_ZOOM_KEY, String(cellIndex));
  }, [cellIndex]);

  const cols = map[0]?.length ?? 0;
  if (cols === 0 || map.length === 0) return null;

  const factor =
    CELL_SIZE_FACTORS[cellIndex] ?? CELL_SIZE_FACTORS[DEFAULT_CELL_INDEX];
  const cellSize = `clamp(${CELL_SIZE_MIN}, calc(var(--game-viewport-width) * ${factor}), ${CELL_SIZE_MAX})`;

  // Entradas são os tiles de rota (fixa ou condicional): a porta pode estar
  // fechada por quest, mas continua sendo uma saída no mapa.
  const doors = new Set<string>();
  for (const tile of tiles) {
    if (tile.route || tile.getRoute) doors.add(cellKey(tile.x, tile.y));
  }

  const npcCells = new Set<string>();
  for (const npc of npcs) {
    if (npc.hidden) continue;
    npcCells.add(cellKey(Math.floor(npc.gridX), Math.floor(npc.gridY)));
  }

  const playerCell = cellKey(
    Math.floor(player.gridX),
    Math.floor(player.gridY),
  );

  return (
    <aside className={styles.miniMap} aria-label="Mini-mapa">
      <div className={styles.panel}>
        <div
          className={styles.grid}
          style={{
            gridTemplateColumns: `repeat(${cols}, ${cellSize})`,
            gridAutoRows: cellSize,
          }}
        >
          {map.map((row, y) =>
            row.map((value, x) => {
              const key = cellKey(x, y);
              const hasNpc = npcCells.has(key);
              const isPlayer = key === playerCell;
              const isDoor = doors.has(key);
              const className = [
                styles.cell,
                // No mapa de cena, 0 é piso e qualquer outro valor bloqueia
                // (1 = parede, 2 = NPC). O NPC ganha o ponto vermelho por cima.
                value === 0 ? styles.floor : styles.wall,
                isDoor ? styles.door : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <div key={key} className={className}>
                  {hasNpc && !isPlayer && <span className={styles.npc} />}
                  {isPlayer && <span className={styles.player} />}
                </div>
              );
            }),
          )}
        </div>
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.button}
          onClick={() =>
            setCellIndex((prev) => Math.max(0, prev - 1))
          }
          disabled={cellIndex <= 0}
          aria-label="Diminuir minimapa"
        >
          <Minus size="1em" />
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() =>
            setCellIndex((prev) =>
              Math.min(CELL_SIZE_FACTORS.length - 1, prev + 1),
            )
          }
          disabled={cellIndex >= CELL_SIZE_FACTORS.length - 1}
          aria-label="Aumentar minimapa"
        >
          <Plus size="1em" />
        </button>
      </div>
    </aside>
  );
}
