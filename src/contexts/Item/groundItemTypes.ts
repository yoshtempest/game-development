export type GroundItemContextType = {
  addLoot: (
    locationId: string,
    x: number,
    y: number,
    items: GroundItem[],
  ) => void;
  removeItem: (
    locationId: string,
    x: number,
    y: number,
    itemId: ItemId,
  ) => void;
  collectAll: (locationId: string, x: number, y: number) => GroundItem[];
  getLootAt: (locationId: string) => GroundLoot[];
  clearAll: (locationId: string) => void;
  currentLocationId: string | null;
  setCurrentLocationId: (id: string | null) => void;
};
