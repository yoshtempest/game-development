import { babidiPortalPath } from "@/legacy/babidiPortals/utils/babidiPortalPath";
import { PORTAL_WORLDS, getPortalHue } from "@/data/scene/portalWorlds";
import { PORTAL_ROOM_EXIT } from "@/scenes/portalRoom/one/position";
import { getEntityZIndex } from "@/utils/entityDepth";
import styles from "./styles.module.css";

type Props = {
  playerLevel: number;
  tileSize: number;
};

/**
 * Tudo o que se vê na sala branca: a saída azul e os doze portais. É o portal
 * do Babidi com a matiz girada, então não precisa de arte nova por mundo.
 */
export function PortalRoomWorld({ playerLevel, tileSize }: Props) {
  return (
    <>
      <span
        aria-hidden
        className={styles.exit}
        style={{
          left: (PORTAL_ROOM_EXIT.x + 0.5) * tileSize,
          top: (PORTAL_ROOM_EXIT.y + 0.6) * tileSize,
          width: tileSize * 1.5,
          height: tileSize * 1.5,
        }}
      >
        <span className={styles.wave} />
        <span className={styles.wave} />
        <span className={styles.wave} />
        <span className={styles.core} />
      </span>

      {PORTAL_WORLDS.map((world, index) => {
        const isOpen = playerLevel >= world.minLevel;
        return (
          <span
            key={world.id}
            className={styles.portal}
            style={{
              left: (world.gridX + 0.5) * tileSize,
              top: (world.gridY + 1) * tileSize,
              width: tileSize * 1.5,
              zIndex: getEntityZIndex(world.gridY),
            }}
          >
            <img
              decoding="async"
              className={`${styles.sprite} ${isOpen ? "" : styles.locked}`}
              style={{ filter: `hue-rotate(${getPortalHue(index)}deg)` }}
              src={babidiPortalPath("default")}
              alt={`Portal: ${world.name}`}
            />
            <span className={styles.label}>
              {world.name}
              <small>
                {isOpen ? `Nv. ${world.minLevel}` : `🔒 Nv. ${world.minLevel}`}
              </small>
            </span>
          </span>
        );
      })}
    </>
  );
}
