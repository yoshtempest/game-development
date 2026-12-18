import { SAVE_TABS, SAVE_TAB_LABELS } from "@/data/saves/tabs";
import type { SaveTab } from "@/data/saves/tabs";
import type { SlotIndex } from "@/services/save/slotManager";
import type { SaveItem } from "@/services/save/saveItem";
import styles from "./styles.module.css";

type TabsProps = {
  activeTab: SaveTab;
  isOnTab: boolean;
  onSelect: (tab: SaveTab) => void;
};

/** Abas ficam fora da lista para o scroll não levar a navegação junto. */
export function SaveTabs({ activeTab, isOnTab, onSelect }: TabsProps) {
  return (
    <div className="tabs">
      {SAVE_TABS.map((tab) => (
        <button
          key={tab}
          type="button"
          className={`${"tab"} ${activeTab === tab ? "tabActive" : ""} ${isOnTab && activeTab === tab ? "tabSelected" : ""}`}
          onClick={() => onSelect(tab)}
        >
          {SAVE_TAB_LABELS[tab]}
        </button>
      ))}
    </div>
  );
}

type ActionProps = {
  item: SaveItem;
  isSelected: boolean;
  onActivate: () => void;
};

export function SaveActionRow({ item, isSelected, onActivate }: ActionProps) {
  return (
    <div
      className={`${styles.action} ${isSelected ? styles.selected : ""} ${item.danger ? styles.actionDanger : ""} ${item.key === "back" ? styles.backAction : ""}`}
      onClick={onActivate}
    >
      {item.label}
    </div>
  );
}

type ConfirmProps = {
  slot: SlotIndex;
  selectedIndex: number;
  onSelect: (index: number) => void;
};

export function SaveDeleteConfirm({
  slot,
  selectedIndex,
  onSelect,
}: ConfirmProps) {
  const confirmItems = ["Sim, excluir", "Não, voltar"];

  return (
    <div className="containerOfNavbar">
      <h2 className={styles.title}>Excluir Save {slot + 1}?</h2>
      <div className={styles.actionList}>
        {confirmItems.map((label, i) => (
          <div
            key={label}
            className={`${styles.action} ${selectedIndex === i ? styles.selected : ""} ${i === 0 ? styles.actionDanger : ""}`}
            onClick={() => onSelect(i)}
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
