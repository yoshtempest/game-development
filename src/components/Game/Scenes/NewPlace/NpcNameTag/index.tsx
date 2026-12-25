import styles from "./styles.module.css";

type Props = {
  gridX: number;
  gridY: number;
  tileSize: number;
  name: string;
};

/** Nome aos pés do NPC: vários moradores dos mundos ainda não têm sprite. */
export function NpcNameTag({ gridX, gridY, tileSize, name }: Props) {
  return (
    <span
      className={styles.tag}
      style={{ left: (gridX + 0.5) * tileSize, top: (gridY + 1.8) * tileSize }}
    >
      {name}
    </span>
  );
}
