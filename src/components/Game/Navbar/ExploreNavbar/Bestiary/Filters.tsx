import { CLASS_DATA } from "@/data/npc";
import type { NPCClass } from "@/data/npc";
import type { ElementType } from "@/utils/types/battle/element";
import { ELEMENTS } from "./helpers";
import styles from "./styles.module.css";

type Props = {
  encounteredCount: number;
  total: number;
  elementFilter: ElementType | "all";
  classFilter: NPCClass | "all";
  onElementFilterChange: (filter: ElementType | "all") => void;
  onClassFilterChange: (filter: NPCClass | "all") => void;
};

export function BestiaryFilters({
  encounteredCount,
  total,
  elementFilter,
  classFilter,
  onElementFilterChange,
  onClassFilterChange,
}: Props) {
  return (
    <header className={styles.header}>
      <div className={styles.flexRow}>
        <h2>DelíciaDex</h2>
        <div className={styles.counter}>
          {encounteredCount}/{total} encontrados
        </div>
      </div>

      <div className={styles.filters}>
        <label className={styles.filterField}>
          <span className={styles.filterLabel}>Tipagem</span>
          <select
            value={elementFilter}
            onChange={(e) =>
              onElementFilterChange(e.target.value as ElementType | "all")
            }
          >
            <option value="all">Todas tipagens</option>
            {ELEMENTS.map((el) => (
              <option key={el} value={el}>
                {el}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.filterField}>
          <span className={styles.filterLabel}>Classe</span>
          <select
            value={classFilter}
            onChange={(e) =>
              onClassFilterChange(e.target.value as NPCClass | "all")
            }
          >
            <option value="all">Todas classes</option>
            {Object.keys(CLASS_DATA).map((cls) => (
              <option key={cls} value={cls}>
                {CLASS_DATA[cls as NPCClass].label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </header>
  );
}
