import { ComboCard } from "@/components/Game/Battle/Effects/ComboDisplay/ComboCard";
import styles from "./styles.module.css";

type Props = {
  count: number;
  rank: string;
  progress: number;
  nextRank: string | null;
};

export function ComboDisplay({ count, rank, progress, nextRank }: Props) {
  if (count <= 0) return null;

  return (
    <div className={styles.comboBox}>
      <ComboCard
        count={count}
        rank={rank}
        progress={progress}
        nextRank={nextRank}
      />
    </div>
  );
}
