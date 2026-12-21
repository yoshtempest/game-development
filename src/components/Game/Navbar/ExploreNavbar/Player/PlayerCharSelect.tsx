import { itemFilterPath, playerPath } from "@/utils/paths";
import { CHARACTERS } from "@/data/characters/list";

import { getPlayerCharLabel } from "./usePlayerProfileStats";
import styles from "./styles.module.css";

type Props = {
  isSummaryView: boolean;
  selectedChar: string;
  onSelectIndex: (index: number) => void;
};

/** Linha horizontal de seleção de personagem (ícone "Todos" + faces). */
export function PlayerCharSelect({
  isSummaryView,
  selectedChar,
  onSelectIndex,
}: Props) {
  return (
    <div className={styles.charSelectRow}>
      <img
        loading="lazy"
        decoding="async"
        src={itemFilterPath("all.webp")}
        alt="Todos"
        className={` ${styles.charFace} ${isSummaryView ? styles.charBtnActive : ""}`}
        onClick={() => onSelectIndex(0)}
      />
      {CHARACTERS.map((char, index) => (
        <span
          key={char}
          className={`${styles.charBtn} ${
            !isSummaryView && char === selectedChar
              ? styles.charBtnActive
              : ""
          }`}
          onClick={() => onSelectIndex(index + 1)}
        >
          <img
            loading="lazy"
            decoding="async"
            src={playerPath(`/${char}/face.webp`)}
            alt={getPlayerCharLabel(char)}
            className={styles.charFace}
            onError={(e) => {
              e.currentTarget.src = playerPath(
                `/${char}/expressions/default.webp`,
              );
            }}
          />
        </span>
      ))}
    </div>
  );
}
