import { rootAssetPath } from "@/utils/paths";
import { useRef } from "react";
import { Trash2, Save, Plus } from "lucide-react";
import { useSaveMenu } from "@/hooks/menu/useSave";
import { isSlotUsed } from "@/services/save/slotManager";
import {
  loadGameForSlot,
  getPlayTimeForSlot,
  requestManualSave,
} from "@/services/save/saveService";
import { getSceneImage, getSceneLabel } from "@/utils/sceneImages";
import { formatTime } from "@/utils/formatDuration";
import { ReplayList } from "@/components/Game/Navbar/ExploreNavbar/Saves/ReplayList";
import { SAVE_TABS, SAVE_TAB_LABELS } from "@/data/saves/tabs";
import styles from "./styles.module.css";

function formatSavedAt(savedAt?: number): string | null {
  if (!savedAt) return null;
  const d = new Date(savedAt);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function Saves() {
  const listRef = useRef<HTMLDivElement>(null);
  const {
    confirmDelete,
    selectedIndex,
    items,
    activeSlot,
    activeTab,
    isOnTab,
    activateIndex,
    requestDeleteSlot,
    requestNewGame,
    selectTab,
  } = useSaveMenu(listRef);
  if (confirmDelete !== "none") {
    const confirmItems = ["Sim, excluir", "Não, voltar"];
    return (
      <div className="containerOfNavbar">
        <h2 className={styles.title}>Excluir Save {confirmDelete.slot + 1}?</h2>
        <div className={styles.actionList}>
          {confirmItems.map((label, i) => (
            <div
              key={label}
              className={`${styles.action} ${selectedIndex === i ? styles.selected : ""} ${i === 0 ? styles.actionDanger : ""}`}
              onClick={() => activateIndex(i)}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`containerOfNavbar ${styles.center}`}>
      <div className="tabs">
        {SAVE_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            className={`${"tab"} ${activeTab === tab ? "tabActive" : ""} ${isOnTab && activeTab === tab ? "tabSelected" : ""}`}
            onClick={() => selectTab(tab)}
          >
            {SAVE_TAB_LABELS[tab]}
          </button>
        ))}
      </div>

      {activeTab === "saves" && (
        <div ref={listRef} className={styles.itemList}>
          {items.map((item, i) => {
            const isSelected = selectedIndex === i;
            const isSlot = item.key.startsWith("slot-");

            if (isSlot && item.slot !== undefined) {
              const slot = item.slot;
              const used = isSlotUsed(slot);
              const isActive = slot === activeSlot;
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
                  key={item.key}
                  className={`${styles.slotCard} ${isSelected ? styles.selected : ""} ${isActive ? styles.active : ""}`}
                  onClick={() => activateIndex(i)}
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
                      {isActive && (
                        <span className={styles.activeBadge}> &gt; Ativo</span>
                      )}
                    </span>
                    {used ? (
                      <>
                        <span className={styles.sceneLabel}>{sceneLabel}</span>
                        <span className={styles.playTime}>
                          {formatTime(playTime)}
                        </span>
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
                              requestManualSave();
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
                            requestDeleteSlot(slot);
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
                          requestNewGame(slot);
                        }}
                      >
                        <Plus size={18} />
                      </button>
                    )}
                  </div>
                </div>
              );
            }


            return (
              <div
                key={item.key}
                className={`${styles.action} ${isSelected ? styles.selected : ""} ${item.danger ? styles.actionDanger : ""} ${item.key === "back" ? styles.backAction : ""}`}
                onClick={() => activateIndex(i)}
              >
                {item.label}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === "replays" && <ReplayList isOnTab={isOnTab} />}
    </div>
  );
}
