import { useState } from "react";

import type { AdminQuestEntry, AdminQuestKind } from "../../questCatalog";
import { QuestDetails } from "./QuestDetails";
import { QuestFilters } from "./QuestFilters";
import { QuestList } from "./QuestList";
import styles from "./styles.module.css";

type Props = {
  quests: AdminQuestEntry[];
  kind: AdminQuestKind;
  kindOptions: AdminQuestKind[];
  onKindChange: (kind: AdminQuestKind) => void;
};

export function AdminQuests({ quests, kind, kindOptions, onKindChange }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = quests.find((q) => q.id === selectedId) ?? null;

  return (
    <section className={styles.section}>
      <QuestFilters
        kind={kind}
        kindOptions={kindOptions}
        onKindChange={onKindChange}
      />

      <div className={styles.layout}>
        <QuestList
          quests={quests}
          selectedId={selectedId}
          onSelect={(id) =>
            setSelectedId((prev) => (prev === id ? null : id))
          }
        />

        <div className={styles.details}>
          <QuestDetails quest={selected} />
        </div>
      </div>
    </section>
  );
}
