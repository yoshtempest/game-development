import styles from "./styles.module.css";

/** Friso tech na base da tela de batalha (issue #608). Só decoração. */
export function BattleHudFrame() {
  return (
    <div className={styles.frame} aria-hidden>
      <span className={styles.line} />
      <span className={`${styles.stripes} ${styles.stripesLeft}`} />
      <span className={`${styles.stripes} ${styles.stripesRight}`} />
    </div>
  );
}
