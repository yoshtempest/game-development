import { itemPath } from "@/utils/paths";

import { NpcCardImage } from "@/components/Game/NpcCard";

import { ITEMS } from "@/data/items";
import { getCardNpcType } from "@/data/npc";
import { useDropControls } from "@/hooks/menu/useDropControls";
import type { InventoryItem } from "@/utils/types/player/inventory";

import { useKeyHints } from "@/utils/keyBindings";
import styles from "./styles.module.css";

type Props = {
  isOpen: boolean;
  item: InventoryItem;
  onDrop: (qty: number) => void;
  onClose: () => void;
};

export function DropItem({ isOpen, item, onDrop, onClose }: Props) {
  const { bracket } = useKeyHints();
  const itemData = ITEMS[item.id];
  const cardNpcType = getCardNpcType(item.id);
  const maxQty = item.qty ?? 1;

  const { qty, increase, decrease, confirmDrop, cancel } = useDropControls({
    isOpen,
    maxQty,
    onDrop,
    onClose,
  });

  if (!isOpen || !itemData) return null;

  return (
    <div className="overlay">
      <div className={styles.modal}>
        <div className={styles.title}>Largar item</div>

        <div className={styles.itemPreview}>
          {cardNpcType ? (
            <NpcCardImage
              npcType={cardNpcType}
              alt={itemData.name}
              className={styles.itemIcon}
            />
          ) : (
            <img
              loading="lazy"
              decoding="async"
              className={styles.itemIcon}
              src={itemData.image ?? itemPath(`${item.id}.webp`)}
              alt={itemData.name}
            />
          )}
          <span className={styles.itemName}>{itemData.name}</span>
        </div>

        <div className={styles.qtyRow}>
          <button
            type="button"
            className={styles.qtyButton}
            onClick={decrease}
            aria-label="Diminuir quantidade"
          >
            −
          </button>
          <span className={styles.qtyLabel}>Quantidade:</span>
          <span className={styles.qtyValue}>{qty}</span>
          <span className={styles.qtyMax}>/ {maxQty}</span>
          <button
            type="button"
            className={styles.qtyButton}
            onClick={increase}
            aria-label="Aumentar quantidade"
          >
            +
          </button>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.dropButton}
            onClick={confirmDrop}
          >
            Largar
          </button>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={cancel}
          >
            Cancelar
          </button>
        </div>

        <div className="hint">
          {bracket("[W/S] Quantidade · [L] Largar · [B] Cancelar")}
        </div>
      </div>
    </div>
  );
}
