import type { AdminQuestEntry } from "../../questCatalog";
import { kindLabel } from "./helpers";
import styles from "./styles.module.css";

type Props = {
  quests: AdminQuestEntry[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function QuestList({ quests, selectedId, onSelect }: Props) {
  return (
    <div className={styles.list}>
      {quests.map((quest) => (
        <button
          key={quest.id}
          type="button"
          className={`${styles.row} ${selectedId === quest.id ? styles.rowActive : ""}`}
          onClick={() => onSelect(quest.id)}
        >
          <div className={styles.left}>
            {quest.image ? (
              <img
                className={styles.thumb}
                src={quest.image}
                alt={quest.name}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className={styles.thumbPlaceholder} aria-hidden="true" />
            )}
            <div className={styles.nameBlock}>
              <span className={styles.name}>{quest.name}</span>
              <span className={styles.id}>{quest.id}</span>
            </div>
          </div>
          <span className={styles.kindBadge}>{kindLabel(quest.kind)}</span>
        </button>
      ))}
    </div>
  );
}
