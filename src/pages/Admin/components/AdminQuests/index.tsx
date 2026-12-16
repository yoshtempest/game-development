import { useState } from "react";

import type { AdminQuestEntry, AdminQuestKind } from "../../questCatalog";
import { QUEST_KIND_LABELS } from "../../questCatalog";
import { QuestDetails } from "./QuestDetails";
import styles from "./styles.module.css";

type Props = {
  quests: AdminQuestEntry[];
  kind: AdminQuestKind;
  kindOptions: AdminQuestKind[];
  onKindChange: (kind: AdminQuestKind) => void;
};

function kindLabel(kind: AdminQuestEntry["kind"]): string {
  if (kind === "history") return "História";
  if (kind === "sidequest") return "Sidequest";
  if (kind === "daily") return "Diária";
  return "Semanal";
}

export function AdminQuests({ quests, kind, kindOptions, onKindChange }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = quests.find((q) => q.id === selectedId) ?? null;

  return (
    <section className={styles.section}>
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

      <div className={styles.layout}>
        <div className={styles.list}>
          {quests.map((quest) => (
            <button
              key={quest.id}
              type="button"
              className={`${styles.row} ${selectedId === quest.id ? styles.rowActive : ""}`}
              onClick={() =>
                setSelectedId((prev) => (prev === quest.id ? null : quest.id))
              }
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

        <div className={styles.details}>
          <QuestDetails quest={selected} />
        </div>
      </div>
    </section>
  );
}
