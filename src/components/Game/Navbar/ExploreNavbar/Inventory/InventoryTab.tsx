import { chestPath } from "@/utils/paths";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useGameControls } from "@/contexts/GameControlsContext";
import { useInventoryMenu } from "@/hooks/menu/useInventory";
import type { FilterConfig } from "@/utils/types/inventory/filterConfig";
import {
  useChestOpening,
  type ChestOpenOutcome,
} from "@/hooks/chest/useChestOpening";
import styles from "./styles.module.css";
import { ITEMS } from "@/data/items";
import { CHEST_OPENED_SPRITES } from "@/data/items/chests/chestItems";
import { FilterBar } from "./FilterBar";
import { ListItem } from "./ListItem";
import { RewardsView } from "./RewardsView";
import { ChestOpeningAnimation } from "./ChestOpeningAnimation";
import { useItemEffect } from "@/hooks/items/useItemEffect";
import { FILTER_LABELS } from "@/data/inventory/labels";
import {
  getItemOriginInfo,
  isProfessionItem,
} from "@/data/inventory/itemInfo";
import { INVENTORY_GRID_COLUMNS } from "@/data/inventory/tabs";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { CHARACTERS } from "@/data/characters/list";
import type { InventoryItem } from "@/utils/types/player/inventory";
import { useMenuSFX } from "@/hooks/menu/useMenuSFX";
import { useStableCallback } from "@/hooks/useStableCallback";
import { useSFXPool } from "@/hooks/menu/useSFXPool";
import { useConsumeItem } from "@/hooks/menu/useConsumeItem";
import { useItemControls } from "@/hooks/menu/itemControls/useItemControls";
import { useRewardsControls } from "@/hooks/menu/rewardsControls/useRewardsControls";
import { DropItem } from "./DropItem";
import { isDroppable } from "@/data/items/droppable";
import { useGroundItems } from "@/contexts/Item/GroundItemContext";
import { usePlayer } from "@/contexts/PlayerContext";

const CURRENCY_IDS = ["kwanzas", "hypercoin"] as const;

type Props = {
  isActive: boolean;
  chestReady: boolean;
  onFocusChest: () => void;
  onFocusTabs: () => void;
  onPopup: (message: string) => void;
};

/**
 * Conteúdo da aba Inventário. O baú diário vive no cabeçalho do host (ao lado
 * das abas) para poder ser aberto de qualquer subseção; aqui ficam apenas os
 * baús de item da mochila.
 */
export function InventoryTab({
  isActive,
  chestReady,
  onFocusChest,
  onFocusTabs,
  onPopup,
}: Props) {
  const { items, maxSlots, removeItem } = useInventory();
  const { progress } = useCharacterProgress();
  const { addLoot, currentLocationId } = useGroundItems();
  const { player } = usePlayer();
  const listRef = useRef<HTMLUListElement>(null);
  const [filterType, setFilterType] = useState<string>("all");

  const totalCoins = CHARACTERS.reduce(
    (sum, c) => sum + (progress[c]?.coins ?? 0),
    0,
  );
  const totalHyperCoins = CHARACTERS.reduce(
    (sum, c) => sum + (progress[c]?.hyperCoins ?? 0),
    0,
  );

  const currencyItems = useMemo<InventoryItem[]>(
    () => [
      { id: "kwanzas", qty: totalCoins },
      { id: "hypercoin", qty: totalHyperCoins },
    ],
    [totalCoins, totalHyperCoins],
  );

  const itemsWithCurrency = useMemo(
    () => [...currencyItems, ...items],
    [currencyItems, items],
  );

  const filteredItems = useMemo(() => {
    if (filterType === "all") return itemsWithCurrency;
    if (filterType === "profession") {
      return itemsWithCurrency.filter((item) => isProfessionItem(item.id));
    }
    return itemsWithCurrency.filter((item) => {
      const itemData = item ? ITEMS[item.id] : null;
      return itemData?.type === filterType;
    });
  }, [filterType, itemsWithCurrency]);

  const filterConfig = useMemo<FilterConfig | null>(
    () => ({
      labels: FILTER_LABELS,
      active: filterType,
      onChange: (type) => setFilterType(type),
      filteredItems,
    }),
    [filterType, filteredItems],
  );

  const { selectedIndex, filterFocused, setFilterFocused, selectIndex } =
    useInventoryMenu(
      isActive,
      listRef,
      filterConfig,
      chestReady,
      onFocusChest,
      onFocusTabs,
    );

  const { activeControls } = useGameControls();

  // Clique/toque: o confirmar físico lê a seleção via ref, que só muda no
  // próximo render. Guardamos o índice e disparamos a camada quando a seleção
  // nova já estiver commitada — evita usar o item anterior por um frame.
  const pendingActivateRef = useRef<number | null>(null);

  const handleItemClick = useCallback(
    (index: number) => {
      if (index === selectedIndex) {
        activeControls.onConfirm?.();
        return;
      }
      pendingActivateRef.current = index;
      setFilterFocused(false);
      selectIndex(index);
    },
    [activeControls, selectedIndex, selectIndex, setFilterFocused],
  );

  useEffect(() => {
    if (pendingActivateRef.current !== selectedIndex) return;
    pendingActivateRef.current = null;
    activeControls.onConfirm?.();
  }, [activeControls, selectedIndex]);

  const {
    openPlayerChest,
    lastResult: chestLastResult,
    setLastResult,
    lastOpened,
    otherChestExists,
    openNextChest,
  } = useChestOpening();

  const { playMove, playSelect } = useMenuSFX();

  const { playSFX } = useSFXPool();
  const { getEffect } = useItemEffect({ playSFX });
  const { consumeItemRef } = useConsumeItem();

  const [openingChestTier, setOpeningChestTier] = useState<NPCClass | null>(
    null,
  );
  const [rewardOptionIndex, setRewardOptionIndex] = useState(0);
  const [rejectedIndex, setRejectedIndex] = useState<number | null>(null);
  const [dropItem, setDropItem] = useState<InventoryItem | null>(null);

  const handleChestOutcome = (outcome: ChestOpenOutcome) => {
    if (outcome.status === "opened") {
      setOpeningChestTier(outcome.result.tier);
    } else if (outcome.status === "inventoryFull") {
      onPopup("Mochila cheia");
    }
  };

  const handleOpenPlayerChest = (id: ItemId) => {
    handleChestOutcome(openPlayerChest(id));
  };

  const handleOpenNextChest = (id?: ItemId) => {
    handleChestOutcome(openNextChest(id));
  };

  const handleConfirmDrop = useCallback(
    (qty: number) => {
      if (!dropItem || !player || !currentLocationId) return;
      removeItem(dropItem.id, qty);
      addLoot(currentLocationId, player.gridX, player.gridY, [
        { id: dropItem.id, qty },
      ]);
      setDropItem(null);
    },
    [dropItem, player, currentLocationId, removeItem, addLoot],
  );

  const handleCloseDrop = useCallback(() => {
    setDropItem(null);
  }, []);

  const hasOtherChest = !!(
    chestLastResult && otherChestExists(chestLastResult.tier)
  );
  const chestRewardsVisible = !!chestLastResult && !openingChestTier;
  const rewardOptionCount = chestRewardsVisible ? (hasOtherChest ? 2 : 1) : 0;

  const closeRewards = useStableCallback(() => setLastResult(null));

  const selectedItem = filteredItems[selectedIndex];
  const selectedItemData = selectedItem ? ITEMS[selectedItem.id] : null;
  // Profissão ou classe: a origem do item aparece só no painel do selecionado.
  const originInfo = selectedItem ? getItemOriginInfo(selectedItem.id) : null;

  const handleDropItem = useCallback(() => {
    if (!selectedItem) return;
    setDropItem(selectedItem);
  }, [selectedItem]);

  const isChestSelected = selectedItemData?.type === "chest";
  const isConsumableSelected =
    selectedItemData?.type === "consumable" ||
    selectedItemData?.type === "food";
  const isMapSelected = selectedItemData?.type === "map";
  const isTeleportSelected = selectedItemData?.type === "teleport";
  const isDroppableItem =
    !!selectedItem &&
    isDroppable(selectedItem.id) &&
    !(CURRENCY_IDS as readonly string[]).includes(selectedItem.id);

  const tier =
    isChestSelected && selectedItem
      ? (selectedItem.id.replace("_chest", "") as NPCClass)
      : null;
  const keyId = tier ? (`${tier}_key` as ItemId) : null;

  useRewardsControls({
    isActive,
    chestRewardsVisible,
    rewardOptionCount,
    lastOpened,
    playMove,
    playSelect,
    closeRewards,
    openNextChest: handleOpenNextChest,
    onRewardOptionChange: setRewardOptionIndex,
  });

  useItemControls({
    isActive,
    filterFocused,
    chestFocused: false,
    selectedItem,
    isConsumableSelected,
    isChestSelected,
    isMapSelected,
    isTeleportSelected,
    isDroppableSelected: isDroppableItem,
    keyId,
    items,
    openPlayerChest: handleOpenPlayerChest,
    getEffect,
    consumeItem: consumeItemRef.current,
    onReject: () => {
      setRejectedIndex(selectedIndex);
      setTimeout(() => setRejectedIndex(null), 1500);
    },
    onNoKey: () => onPopup("Sem chave"),
    onDropItem: handleDropItem,
  });

  if (openingChestTier) {
    return (
      <ChestOpeningAnimation
        closedSrc={chestPath(`${openingChestTier}.webp`)}
        openedSrc={CHEST_OPENED_SPRITES[openingChestTier]}
        onComplete={() => setOpeningChestTier(null)}
      />
    );
  }

  if (chestLastResult) {
    return (
      <RewardsView
        dailyResult={null}
        chestResult={chestLastResult}
        hasOtherChest={hasOtherChest}
        rewardOptionIndex={rewardOptionIndex}
        rewardOptionCount={rewardOptionCount}
        lastOpened={lastOpened}
        onSelect={setRewardOptionIndex}
        onCloseDaily={() => undefined}
        onCloseChest={() => setLastResult(null)}
        onOpenNextChest={handleOpenNextChest}
      />
    );
  }

  const currencyCount = (totalCoins > 0 ? 1 : 0) + (totalHyperCoins > 0 ? 1 : 0);
  const totalUsed = items.length + currencyCount;
  const slotsLabel =
    maxSlots === Infinity ? `${totalUsed} / ∞` : `${totalUsed} / ${maxSlots}`;

  const listItems =
    filterType === "all"
      ? (Array.from({ length: maxSlots }, (_, i) => {
          if (i < CURRENCY_IDS.length) return currencyItems[i];
          return items[i - CURRENCY_IDS.length];
        }) as (typeof items)[number][])
      : filteredItems;

  return (
    <div className={`${styles.tabContent} ${styles.container}`}>
      <div className={styles.toolbar}>
        <h3 className={styles.slotsLabel}>Inventário {slotsLabel}</h3>

        <FilterBar
          filterType={filterType}
          filterFocused={filterFocused}
          onFilterChange={setFilterType}
        />
      </div>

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
              onClick={() => handleItemClick(index)}
            />
          ) : (
            <li key={index} className={`InventoryItem ${styles.cell}`} />
          ),
        )}
      </ul>

      {/* Painel do selecionado: descrição e origem (profissão ou classe) ficam
          aqui para que o grid mostre só ícone e nome. */}
      <div className={styles.details}>
        {selectedItem && originInfo && (
          <>
            <img
              loading="lazy"
              decoding="async"
              className={styles.detailsIcon}
              src={originInfo.icon}
              alt=""
            />
            <div className={styles.detailsText}>
              <span className={styles.detailsLabel}>{originInfo.label}</span>
              {selectedItemData?.description && (
                <span className={styles.description}>
                  {selectedItemData.description}
                </span>
              )}
            </div>
          </>
        )}
      </div>

      {dropItem && (
        <DropItem
          isOpen={!!dropItem}
          item={dropItem}
          onDrop={handleConfirmDrop}
          onClose={handleCloseDrop}
        />
      )}
    </div>
  );
}
