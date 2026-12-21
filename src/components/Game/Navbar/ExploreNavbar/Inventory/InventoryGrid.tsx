import type { RefObject } from "react";

import { INVENTORY_GRID_COLUMNS } from "@/data/inventory/tabs";
import type { InventoryItem } from "@/utils/types/player/inventory";

import { ListItem } from "./ListItem";
import styles from "./styles.module.css";

type Props = {
  listRef: RefObject<HTMLUListElement | null>;
  listItems: (InventoryItem | undefined)[];
  selectedIndex: number;
  rejectedIndex: number | null;
  onItemClick: (index: number) => void;
};

/** Grade de células do inventário (itens + espaços vazios). */
export function InventoryGrid({
  listRef,
  listItems,
  selectedIndex,
  rejectedIndex,
  onItemClick,
}: Props) {
  return (
    <ul
      ref={listRef}
      className={styles.list}
      style={{
        gridTemplateColumns: `repeat(${INVENTORY_GRID_COLUMNS}, minmax(0, 1fr))`,
      }}
    >
      {listItems.map((item, index) =>
        item ? (
          <ListItem
            key={index}
            item={item}
            isSelected={index === selectedIndex}
            rejected={index === rejectedIndex}
            onClick={() => onItemClick(index)}
          />
        ) : (
          <li key={index} className={`InventoryItem ${styles.cell}`} />
        ),
      )}
    </ul>
  );
}
