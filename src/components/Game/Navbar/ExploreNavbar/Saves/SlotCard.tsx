import { Trash2, Save, Plus } from "lucide-react";
import { isSlotUsed } from "@/services/save/slotManager";
import type { SlotIndex } from "@/services/save/slotManager";
import {
  loadGameForSlot,
  getPlayTimeForSlot,
} from "@/services/save/saveService";
import { rootAssetPath } from "@/utils/paths";
import { getSceneImage, getSceneLabel } from "@/utils/sceneImages";
import { formatTime } from "@/utils/formatDuration";
import { formatSavedAt } from "./helpers";
import styles from "./styles.module.css";

type Props = {
  slot: SlotIndex;
  isSelected: boolean;
  isActive: boolean;
  onActivate: () => void;
  onManualSave: () => void;
  onDelete: () => void;
  onNewGame: () => void;
};

export function SlotCard({
  slot,
  isSelected,
  isActive,
  onActivate,
  onManualSave,
  onDelete,
  onNewGame,
}: Props) {
  const used = isSlotUsed(slot);
  const save = used ? loadGameForSlot(slot) : null;
  const sceneImage = save?.lastRoute
    ? getSceneImage(save.lastRoute)
    : rootAssetPath("logo.webp");
  const sceneLabel = save?.lastRoute
    ? getSceneLabel(save.lastRoute)
    : "Sem progresso";
  const playTime = used ? getPlayTimeForSlot(slot) : 0;
  const savedAt = formatSavedAt(save?.savedAt);

  return (
    <div
      className={`${styles.slotCard} ${isSelected ? styles.selected : ""} ${isActive ? styles.active : ""}`}
      onClick={onActivate}
    >
      <img
        loading="lazy"
        decoding="async"
        src={sceneImage}
        alt=""
        className={styles.sceneImage}
      />
      <div className={styles.slotInfo}>
        <span className={styles.slotLabel}>
          Save {slot + 1}
          {isActive && <span className={styles.activeBadge}> &gt; Ativo</span>}
        </span>
        {used ? (
          <>
            <span className={styles.sceneLabel}>{sceneLabel}</span>
            <span className={styles.playTime}>{formatTime(playTime)}</span>
            {savedAt && (
              <span className={styles.savedAt}>Salvo em: {savedAt}</span>
            )}
          </>
        ) : (
          <span className={styles.emptyLabel}>Vazio</span>
        )}
      </div>
      <div className={styles.cardActions}>
        {used ? (
          <>
            {isActive && (
              <button
                type="button"
                className={styles.iconButton}
                title="Salvar jogo"
                aria-label={`Salvar no slot ${slot + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onManualSave();
                }}
              >
                <Save size={18} />
              </button>
            )}
            <button
              type="button"
              className={`${styles.iconButton} ${styles.deleteIconButton}`}
              title={`Excluir Save ${slot + 1}`}
              aria-label={`Excluir Save ${slot + 1}`}
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
            >
              <Trash2 size={18} />
            </button>
          </>
        ) : (
          <button
            type="button"
            className={styles.iconButton}
            title="Novo jogo"
            aria-label={`Novo jogo no slot ${slot + 1}`}
            onClick={(e) => {
              e.stopPropagation();
              onNewGame();
            }}
          >
            <Plus size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
