import { useRef } from "react";
import { useSaveMenu } from "@/hooks/menu/useSave";
import { requestManualSave } from "@/services/save/saveService";
import { ReplayList } from "@/components/Game/Navbar/ExploreNavbar/Saves/ReplayList";
import { SlotCard } from "./SlotCard";
import {
  SaveActionRow,
  SaveDeleteConfirm,
  SaveTabs,
} from "./SaveParts";
import styles from "./styles.module.css";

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
    return (
      <SaveDeleteConfirm
        slot={confirmDelete.slot}
        selectedIndex={selectedIndex}
        onSelect={activateIndex}
      />
    );
  }

  return (
    <div className={`containerOfNavbar ${styles.center}`}>
      <SaveTabs activeTab={activeTab} isOnTab={isOnTab} onSelect={selectTab} />

      {activeTab === "saves" && (
        <div ref={listRef} className={styles.itemList}>
          {items.map((item, i) => {
            const isSelected = selectedIndex === i;

            if (item.key.startsWith("slot-") && item.slot !== undefined) {
              const slot = item.slot;
              return (
                <SlotCard
                  key={item.key}
                  slot={slot}
                  isSelected={isSelected}
                  isActive={slot === activeSlot}
                  onActivate={() => activateIndex(i)}
                  onManualSave={requestManualSave}
                  onDelete={() => requestDeleteSlot(slot)}
                  onNewGame={() => requestNewGame(slot)}
                />
              );
            }

            return (
              <SaveActionRow
                key={item.key}
                item={item}
                isSelected={isSelected}
                onActivate={() => activateIndex(i)}
              />
            );
          })}
        </div>
      )}

      {activeTab === "replays" && <ReplayList isOnTab={isOnTab} />}
    </div>
  );
}
