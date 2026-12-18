import { getNpcDisplayName } from "@/data/npc";
import { formatDuration } from "@/utils/formatDuration";
import type { ReplayData } from "@/utils/types/replay";
import { playerPath, npcPath } from "@/utils/paths";
import { formatReplayDate, getPlayerDisplayName } from "./helpers";
import styles from "./styles.module.css";

type Props = {
  replay: ReplayData;
  isSelected: boolean;
  /** Seleção por clique (som de movimento + troca de índice). */
  onActivate: () => void;
  /** Selecionado confirmado por clique/teclado (som de confirmação). */
  onWatch: () => void;
  /** Botão "Assistir": assiste sem repetir o som de confirmação. */
  onWatchDirect: () => void;
  onRequestDelete: () => void;
};

export function ReplayCard({
  replay,
  isSelected,
  onActivate,
  onWatch,
  onWatchDirect,
  onRequestDelete,
}: Props) {
  const { dateStr, timeStr } = formatReplayDate(replay.date);

  return (
    <div
      className={`${styles.card} ${isSelected ? styles.selected : ""}`}
      onClick={() => {
        if (isSelected) onWatch();
        else onActivate();
      }}
    >
      <div className={styles.cardSprites}>
        <img
          loading="lazy"
          decoding="async"
          src={playerPath(`/${replay.playerCharacter}/face.webp`)}
          alt=""
          className={styles.sprite}
        />
        <span className={styles.vsText}>VS</span>
        <img
          loading="lazy"
          decoding="async"
          src={npcPath(`/${replay.npcType}/face.webp`)}
          alt=""
          className={styles.sprite}
        />
      </div>
      <div className={styles.cardInfo}>
        <span className={styles.cardTitle}>
          {getPlayerDisplayName(replay.playerCharacter)} - nv.
          {replay.playerLevel ?? replay.npcLevel} VS{" "}
          {getNpcDisplayName(replay.npcType)} - nv.{replay.npcLevel}
        </span>
        <span className={styles.cardMeta}>{formatDuration(replay.duration)}</span>
        <span className={styles.cardDate}>
          {dateStr} {timeStr}
        </span>
      </div>
      {isSelected && (
        <div className={styles.cardActions} onClick={(e) => e.stopPropagation()}>
          <button className={styles.actionBtn} onClick={onWatchDirect}>
            Assistir
          </button>
          <button
            className={`${styles.actionBtn} ${styles.actionDanger}`}
            onClick={onRequestDelete}
          >
            Excluir
          </button>
        </div>
      )}
    </div>
  );
}
