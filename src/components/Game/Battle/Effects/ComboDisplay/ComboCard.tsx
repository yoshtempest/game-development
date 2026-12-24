import type { ComboRank } from "@/utils/types/battle/combo";
import styles from "./styles.module.css";

type Props = {
  count: number;
  /** `string` porque o replay guarda a nota como texto solto. */
  rank: string;
  progress: number;
  nextRank: string | null;
};

const RANK_CLASS: Record<ComboRank, string> = {
  F: styles.rankF!,
  E: styles.rankE!,
  D: styles.rankD!,
  C: styles.rankC!,
  B: styles.rankB!,
  A: styles.rankA!,
  S: styles.rankS!,
  "S+": styles.rankSplus!,
  SS: styles.rankSS!,
};

/** Nota, acertos e quanto falta para a próxima nota. A luta e o replay usam. */
export function ComboCard({ count, rank, progress, nextRank }: Props) {
  return (
    <div
      className={`${styles.card} ${RANK_CLASS[rank as ComboRank] ?? ""}`}
    >
      <div className={styles.header}>
        {/* A `key` remonta o texto para o impacto tocar a cada mudança. */}
        <span key={rank} className={styles.rank}>
          {rank}
        </span>
        <span className={styles.hits}>
          <span key={count} className={styles.count}>
            {count}
          </span>
          <span className={styles.label}>
            {count === 1 ? "ACERTO" : "ACERTOS"}
          </span>
        </span>
      </div>
      {nextRank && (
        <div className={styles.progressBar}>
          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <span className={styles.nextLabel}>{nextRank}</span>
        </div>
      )}
    </div>
  );
}
