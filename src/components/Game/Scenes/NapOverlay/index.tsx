import { NAP_MS } from "@/data/scene/nap";
import styles from "./styles.module.css";

/** Tela que escurece, fica preta com os "Z" e clareia de novo. */
export function NapOverlay() {
  return (
    <div
      className={styles.overlay}
      style={{ animationDuration: `${NAP_MS}ms` }}
      role="status"
      aria-label="Dormindo"
    >
      <span className={styles.snore}>Z</span>
      <span className={styles.snore}>z</span>
      <span className={styles.snore}>z</span>
    </div>
  );
}
