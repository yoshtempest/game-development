import { useEffect, useRef, useState } from "react";
import styles from "./styles.module.css";
import { useBestiaryMenu } from "@/hooks/menu/useBestiary";
import { useBestiary } from "@/contexts/Navbar/BestiaryContext";
import { BestiaryFilters } from "./Filters";
import { BestiaryListPane } from "./BestiaryListPane";
import { BestiaryDetailPane } from "./BestiaryDetailPane";
import { buildBestiaryEntries } from "./helpers";
import type { ElementType } from "@/utils/types/battle/element";
import type { NPCClass } from "@/data/npc";

export function DeliciaDex() {
  const { hasEncountered, getKills } = useBestiary();
  const listRef = useRef<HTMLDivElement | null>(null);

  const [elementFilter, setElementFilter] = useState<ElementType | "all">(
    "all",
  );
  const [classFilter, setClassFilter] = useState<NPCClass | "all">("all");

  const entries = buildBestiaryEntries({
    elementFilter,
    classFilter,
    hasEncountered,
    getKills,
  });

  const { selectedIndex, setSelectedIndex } = useBestiaryMenu(
    true,
    listRef,
    entries.length,
  );

  useEffect(() => {
    setSelectedIndex((prev) => (prev < entries.length ? prev : 0));
  }, [entries.length, setSelectedIndex]);

  const encounteredCount = entries.filter((entry) => entry.encountered).length;
  const visibleIndex = Math.min(selectedIndex, Math.max(0, entries.length - 1));
  const selected = entries[visibleIndex];

  return (
    <div className={`containerOfNavbar ${styles.wrapper}`}>
      <div className={styles.shell}>
        <BestiaryFilters
          encounteredCount={encounteredCount}
          total={entries.length}
          elementFilter={elementFilter}
          classFilter={classFilter}
          onElementFilterChange={setElementFilter}
          onClassFilterChange={setClassFilter}
        />

        <div className={styles.content}>
          <BestiaryListPane
            entries={entries}
            listRef={listRef}
            selectedIndex={selectedIndex}
            onSelect={setSelectedIndex}
          />

          <BestiaryDetailPane entry={selected} visibleIndex={visibleIndex} />
        </div>
      </div>
    </div>
  );
}
