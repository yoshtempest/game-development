import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "@/components/Game/Navbar/ExploreNavbar/Config/styles.module.css";
import { DIFFICULTY_LABEL } from "@/data/npc";
import { Settings } from "lucide-react";

type Props = {
  selectedIndex: number;
  selectedColumn: number;
  activeDifficulty: NpcDifficulty;
  onPrev: () => void;
  onNext: () => void;
  /** Clique/toque no card: só seleciona (os triângulos ciclam). */
  onSelect?: () => void;
};

export function DifficultySection({
  selectedIndex,
  selectedColumn,
  activeDifficulty,
  onPrev,
  onNext,
  onSelect,
}: Props) {
  const isSelected = selectedColumn === 0 && selectedIndex === 0;

  return (
    <div className={styles.compactContainer}>
      <div className="navbarContainerRow sectionHeader">
        <Settings />
        <h2>Dificuldade</h2>
      </div>


      <div className={styles.compactSelector}>
        {isSelected && <span className={styles.cursor}>▼</span>}

        <button
          type="button"
          className={`${styles.triangle} ${styles.triangleBlink}`}
          onClick={onPrev}
          aria-label="Dificuldade anterior"
        >
          <ChevronLeft size={28} />
        </button>

        <div
          className={`${styles.item} ${styles.active} ${isSelected ? styles.selected : ""}`}
          onClick={onSelect}
        >
          <h2>
            {(
              DIFFICULTY_LABEL[activeDifficulty] ?? activeDifficulty
            ).toUpperCase()}
          </h2>
        </div>

        <button
          type="button"
          className={`${styles.triangle} ${styles.triangleBlink}`}
          onClick={onNext}
          aria-label="Próxima dificuldade"
        >
          <ChevronRight size={28} />
        </button>
      </div>
    </div>
  );
}
