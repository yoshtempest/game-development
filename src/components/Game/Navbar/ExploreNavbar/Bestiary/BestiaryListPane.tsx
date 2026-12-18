import type { RefObject } from "react";
import { BestiaryCard } from "./Card";
import type { BestiaryEntry } from "./helpers";
import styles from "./styles.module.css";

type Props = {
  entries: BestiaryEntry[];
  listRef: RefObject<HTMLDivElement | null>;
  selectedIndex: number;
  onSelect: (index: number) => void;
};

export function BestiaryListPane({
  entries,
  listRef,
  selectedIndex,
  onSelect,
}: Props) {
  return (
    <aside className={styles.listPane}>
      <div className={styles.paneHeading}>
        <span>Criaturas</span>
        <span>{entries.length}</span>
      </div>

      <div className={styles.list} ref={listRef}>
        {entries.map((entry, index) => (
          <BestiaryCard
            key={entry.npcType}
            npcType={entry.npcType}
            isAlfa={entry.isAlfa}
            baseNpcType={entry.baseNpcType}
            name={entry.name}
            encountered={entry.encountered}
            kills={entry.kills}
            npcClass={entry.npcClass}
            location={entry.location}
            description={entry.description}
            attacks={entry.attacks}
            dropItems={entry.dropItems}
            linkedTitles={entry.linkedTitles}
            isSelected={index === selectedIndex}
            variant="list"
            index={index}
            onSelect={() => onSelect(index)}
          />
        ))}

        {entries.length === 0 && (
          <p className={styles.emptyState}>Nenhuma criatura com esses filtros.</p>
        )}
      </div>
    </aside>
  );
}
