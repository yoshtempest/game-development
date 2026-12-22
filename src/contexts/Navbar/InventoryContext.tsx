import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  AddItemOptions,
  InventoryItem,
} from "@/utils/types/player/inventory";

import { INVENTORY_KEY } from "@/data/storageKeys";
import { useCompressedStorage } from "@/hooks/useCompressedStorage";
import { useToggle } from "@/hooks/useToggle";
import { useInventoryActions } from "./useInventoryActions";

type InventoryContextType = {
  items: InventoryItem[];

  addItem: (item: InventoryItem, options?: AddItemOptions) => boolean;
  removeItem: (id: ItemId, qty?: number) => void;
  /** Entrega item a um NPC: remove do inventário e exibe toast. */
  giveItem: (id: ItemId, npcName?: string, qty?: number) => void;
  /** NPC entrega item ao jogador: adiciona ao inventário e exibe toast com imagem do NPC. */
  npcGiveItem: (itemId: ItemId, npcName: string, npcImage?: string) => void;
  hasItem: (id: ItemId) => boolean;
  hasSpaceFor: (incoming: InventoryItem[]) => boolean;

  isOpen: boolean;
  openInventory: () => void;
  closeInventory: () => void;
  toggleInventory: () => void;
  setItems: React.Dispatch<React.SetStateAction<InventoryItem[]>>;
  maxSlots: number;
  setMaxSlots: (slots: number) => void;
};

const InventoryContext = createContext<InventoryContextType | null>(null);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useCompressedStorage<InventoryItem[]>(
    INVENTORY_KEY,
    [],
  );

  const {
    isOpen,
    open: openInventory,
    close: closeInventory,
    toggle: toggleInventory,
  } = useToggle();

  const [maxSlots, setMaxSlots] = useState(20);

  const actions = useInventoryActions({ items, setItems, maxSlots });

  const value = useMemo(
    () => ({
      items,
      setItems,
      ...actions,
      isOpen,
      openInventory,
      closeInventory,
      toggleInventory,
      maxSlots,
      setMaxSlots,
    }),
    [
      items,
      setItems,
      actions,
      isOpen,
      openInventory,
      closeInventory,
      toggleInventory,
      maxSlots,
    ],
  );

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useInventory() {
  const context = useContext(InventoryContext);
  if (!context)
    throw new Error("useInventory deve ser usado dentro do Provider");
  return context;
}
