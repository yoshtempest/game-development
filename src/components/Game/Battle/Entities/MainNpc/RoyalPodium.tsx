import styles from "./styles.module.css";

type Props = {
  /** Centro e topo do palanque, em px da tela. */
  left: number;
  top: number;
  height: number;
};

/** Palanque e trono de onde o Rei Piu assiste à luta (#693). */
export function RoyalPodium({ left, top, height }: Props) {
  return (
    <div className={styles.podium} style={{ left, top, height }}>
      <span className={styles.throne} />
    </div>
  );
}
