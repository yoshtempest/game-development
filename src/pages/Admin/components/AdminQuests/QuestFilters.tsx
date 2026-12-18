import type { AdminQuestKind } from "../../questCatalog";
import { QUEST_KIND_LABELS } from "../../questCatalog";
import styles from "./styles.module.css";

type Props = {
  kind: AdminQuestKind;
  kindOptions: AdminQuestKind[];
  onKindChange: (kind: AdminQuestKind) => void;
};

export function QuestFilters({ kind, kindOptions, onKindChange }: Props) {
  return (
    <div className={styles.filters}>
      <span className={styles.filterLabel}>Tipo:</span>
      <select
        className={styles.select}
        value={kind}
        onChange={(e) => onKindChange(e.target.value as AdminQuestKind)}
      >
        {kindOptions.map((option) => (
          <option key={option} value={option}>
            {QUEST_KIND_LABELS[option]}
          </option>
        ))}
      </select>
    </div>
  );
}
