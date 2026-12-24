import styles from "./styles.module.css";

type Props = {
  x: number;
  y: number;
  tileSize: number;
};

const WEEKDAY = new Intl.DateTimeFormat("pt-BR", { weekday: "long" });
const MONTH = new Intl.DateTimeFormat("pt-BR", { month: "long" });

/** Folhinha gigante aberta no dia de hoje. */
export function AlmanaxCalendar({ x, y, tileSize }: Props) {
  const today = new Date();
  return (
    <div
      className={styles.calendar}
      style={{
        left: (x + 0.5) * tileSize,
        top: (y + 1) * tileSize,
        width: tileSize * 2.6,
        height: tileSize * 2.8,
        fontSize: tileSize * 0.28,
      }}
    >
      <span className={styles.month}>{MONTH.format(today)}</span>
      <span className={styles.day}>{today.getDate()}</span>
      <span className={styles.weekday}>{WEEKDAY.format(today)}</span>
    </div>
  );
}
