import { BestiaryCard } from "./Card";
import type { BestiaryEntry } from "./helpers";
import styles from "./styles.module.css";

type Props = {
  entry: BestiaryEntry | undefined;
  visibleIndex: number;
};

export function BestiaryDetailPane({ entry, visibleIndex }: Props) {
  return (
    <section className={styles.detailPane}>
      <div className={styles.paneHeading}>
        <span>Ficha</span>
        {entry && <span>#{String(visibleIndex + 1).padStart(2, "0")}</span>}
      </div>

      <div className={styles.detailScroll}>
        {entry ? (
          <BestiaryCard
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
            isSelected={false}
            variant="detail"
            index={visibleIndex}
          />
        ) : (
          <p className={styles.emptyState}>
            Selecione uma criatura para ver a ficha.
          </p>
        )}
      </div>
    </section>
  );
}
