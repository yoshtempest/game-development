import { itemPath } from "@/utils/paths";

import { ITEMS } from "@/data/items";
import { useInventory } from "@/contexts/Navbar/InventoryContext";

import type { ContainerSlot } from "@/utils/types/container";

import { useKeyHints } from "@/utils/keyBindings";
import styles from "./styles.module.css";

type Props = {
  isOpen: boolean;
  label: string;
  cols: number;
  size: number;
  slots: ContainerSlot[];
  selectedIndex: number;
  onPickupSlot: (index: number) => void;
  onClose: () => void;
};

function SlotContent({ slot }: { slot: ContainerSlot }) {
  if (!slot) return null;

  const itemData = ITEMS[slot.id];
  if (!itemData) return null;

  return (
    <div className={styles.slotContent}>
      <img
        loading="lazy"
        decoding="async"
        className={styles.slotIcon}
        src={itemData.image ?? itemPath(`${slot.id}.webp`)}
        alt={itemData.name}
      />
      <span className={styles.slotName}>{itemData.name}</span>
    </div>
  );
}

export function Container({
  isOpen,
  label,
  cols,
  size,
  slots,
  selectedIndex,
  onPickupSlot,
  onClose,
}: Props) {
  const { items } = useInventory();
  const { bracket } = useKeyHints();

  if (!isOpen) return null;

  const renderedSlots = Array.from(
    { length: size },
    (_, i) => slots[i] ?? null,
  );

  const gridStyle = { gridTemplateColumns: `repeat(${cols}, 1fr)` };

  return (
    <div className={`overlay ${styles.overlay}`}>
      <div className={styles.modal}>
        <div>
          <div className={styles.title}>{label}</div>

          <div className={styles.slotsGrid} style={gridStyle}>
            {renderedSlots.map((slot, i) => (
              <div
                key={i}
                className={`${styles.slot} ${i === selectedIndex ? styles.slotSelected : ""} ${slot ? styles.slotClickable : ""}`}
                onClick={slot ? () => onPickupSlot(i) : undefined}
              >
                <SlotContent slot={slot} />
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className={styles.title}>Seu inventário</div>

          <div className={styles.slotsGrid} style={gridStyle}>
            {items.length === 0 ? (
              <div className={styles.emptyInventory}>Vazio</div>
            ) : (
              items.map((item) => (
                <div key={item.id} className={styles.slot}>
                  <SlotContent slot={item} />
                </div>
              ))
            )}
          </div>

          <div className="hint">{bracket("[L] Pegar · [B] Fechar")}</div>
          <button type="button" className={styles.closeButton} onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
