import type { ReactNode } from "react";

import { StatRow } from "./StatRow";
import { getPlayerCharLabel } from "./usePlayerProfileStats";
import styles from "./styles.module.css";

type Stat = { label: string; value: ReactNode; progress?: number };

type Props = {
  isSummaryView: boolean;
  selectedChar: string;
  summaryStats: Stat[];
  characterStats: Stat[];
  progressStats: Stat[];
};

/** Seções de resumo, personagem e progresso da tela de perfil. */
export function PlayerStatsSections({
  isSummaryView,
  selectedChar,
  summaryStats,
  characterStats,
  progressStats,
}: Props) {
  return (
    <>
      {isSummaryView ? (
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Resumo</div>
          {summaryStats.map((stat) => (
            <StatRow key={stat.label} label={stat.label} value={stat.value} />
          ))}
        </div>
      ) : (
        <div className={styles.section}>
          <div className={styles.sectionTitle}>
            {getPlayerCharLabel(selectedChar)}
          </div>
          {characterStats.map((stat) => (
            <StatRow key={stat.label} label={stat.label} value={stat.value} />
          ))}
        </div>
      )}

      <div className={styles.section}>
        <div className={styles.sectionTitle}>Progresso</div>

        {progressStats.map((stat) => (
          <StatRow
            key={stat.label}
            label={stat.label}
            value={stat.value}
            progress={stat.progress}
          />
        ))}
      </div>
    </>
  );
}
