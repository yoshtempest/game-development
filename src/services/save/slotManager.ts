import type { StorageLike } from "./storageService";

const ACTIVE_SLOT_KEY = "active_save_slot";

export const CONTAINER_KEY_PREFIX = "container_";

export const SAVE_SLOT_COUNT = 8;
export const ALL_SAVE_SLOTS: SlotIndex[] = Array.from({ length: SAVE_SLOT_COUNT }, (_, i) => i as SlotIndex);
export type SlotIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

/**
 * Chave que `slotKey()` aceita.
 *
 * Fechar o tipo em `GAME_STATE_KEYS` é o que mantém o invariante do
 * `clearSlot` verificável: uma chave nova só passa a existir depois de
 * entrar na lista, então o compilador recusa um `slotKey("nova")` que o
 * delete de slot não saberia apagar. Chaves de container são dinâmicas
 * (`container_<id>`) e varridas pelo prefixo, por isso entram como
 * template literal em vez de item da lista.
 */
export type SlotScopedKey =
  (typeof GAME_STATE_KEYS)[number] | `${typeof CONTAINER_KEY_PREFIX}${string}`;

/**
 * Gerencia os slots de save. O backend é injetado no constructor.
 * Funções standalone abaixo mantêm a API antiga de módulo, delegando
 * à instância padrão (localStorage).
 */
export class SlotManager {
  private readonly storage: StorageLike;

  constructor(storage: StorageLike) {
    this.storage = storage;
  }

  getActiveSlot(): SlotIndex {
    const raw = this.storage.getItem(ACTIVE_SLOT_KEY);
    const n = Number(raw);
    if (Number.isInteger(n) && n >= 0 && n < SAVE_SLOT_COUNT) return n as SlotIndex;
    return 0;
  }

  setActiveSlot(slot: SlotIndex) {
    this.storage.setItem(ACTIVE_SLOT_KEY, String(slot));
  }

  slotKey(key: SlotScopedKey): string {
    return this.slotKeyFor(this.getActiveSlot(), key);
  }

  slotKeyFor(slot: SlotIndex, key: SlotScopedKey): string {
    return `${key}_${slot}`;
  }

  getSlotCount(): number {
    return this.getUsedSlots().length;
  }

  isSlotUsed(slot: SlotIndex): boolean {
    return !!this.storage.getItem(this.slotKeyFor(slot, "game_save"));
  }

  getAvailableSlots(): SlotIndex[] {
    return ALL_SAVE_SLOTS.filter((slot) => !this.isSlotUsed(slot));
  }

  getUsedSlots(): SlotIndex[] {
    return ALL_SAVE_SLOTS.filter((slot) => this.isSlotUsed(slot));
  }

  hasAnySave(): boolean {
    return ALL_SAVE_SLOTS.some((slot) => this.isSlotUsed(slot));
  }

  /**
   * Every slot-scoped storage key, i.e. every key ever passed through
   * `slotKey()`. `clearSlot` erases exactly this list, so a key that is
   * written per slot but missing here survives a deletion and leaks into
   * the next save started on that slot. Container keys are not listed:
   * they share the `container_` prefix and are swept separately.
   *
   * `SlotScopedKey` fecha `slotKey()` em cima desta lista, então uma
   * chave nova não compila antes de entrar aqui.
   */
  clearSlot(slot: SlotIndex) {
    GAME_STATE_KEYS.forEach((key) => {
      this.storage.removeItem(this.slotKeyFor(slot, key));
    });
    // Backup rotativo do snapshot principal (não passa por slotKey como chave registrada).
    this.storage.removeItem(`${this.slotKeyFor(slot, "game_save")}_backup`);

    const containerPrefix = CONTAINER_KEY_PREFIX;
    const containerSuffix = `_${slot}`;
    const keysToRemove: string[] = [];
    for (let i = 0; i < this.storage.length; i++) {
      const key = this.storage.key(i);
      if (
        key &&
        key.startsWith(containerPrefix) &&
        key.endsWith(containerSuffix)
      ) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => this.storage.removeItem(key));
  }

  clearActiveSlot() {
    this.clearSlot(this.getActiveSlot());
  }
}

/**
 * Every slot-scoped storage key, i.e. every key ever passed through
 * `slotKey()`. See SlotManager.clearSlot.
 */
export const GAME_STATE_KEYS = [
  "game_save",
  "jomasio_inventory",
  "jomasio_quests",
  "dailyQuestDate",
  "weeklyQuestDate",
  "characters_progress",
  "flags",
  "jomasio_equipment",
  "titles_data",
  "bestiary",
  "coins",
  "hyperCoins",
  "character",
  "player_class",
  "scene_return_positions",
  "battle_stats",
  "deaths",
  "streak_stats",
  "blocks",
  "npc_class_kills",
  "rewards",
  "monthly_pass",
  "daily_reward_last_claim",
  "daily_chest_last_open",
  "play_time",
  "library_return_position",
  "cafeteria_return_position",
  "pet_progress",
  "pet_affinity",
  "profession_progress",
  "jeso_food_last_delivery",
  "char_unlock_dates",
  "difficulty",
  "replays",
  "visitedLocations",
  "visited_places",
  "scene_memories_seen",
  "heard_npc_dialogues",
  "tombstones",
  "ground_items",
  "footballcourt_dog_spots",
  "babidi_attack_mode",
  "rick_prime_podcast",
  "mercantile_state",
  "captured_souls",
  "almanax_last_read_day",
  "mahoraga_event_last_day",
  "mahoraga_event_last_fought_day",
  "mahoraga_event_notified_today"
] as const;

export const slotManager = new SlotManager(lazilyResolvedDefaultStorage());

function lazilyResolvedDefaultStorage(): StorageLike {
  return localStorage;
}

export const getActiveSlot = () => slotManager.getActiveSlot();
export const setActiveSlot = (slot: SlotIndex) =>
  slotManager.setActiveSlot(slot);
export const slotKey = (key: SlotScopedKey) => slotManager.slotKey(key);
export const slotKeyFor = (slot: SlotIndex, key: SlotScopedKey) =>
  slotManager.slotKeyFor(slot, key);
export const getSlotCount = () => slotManager.getSlotCount();
export const isSlotUsed = (slot: SlotIndex) => slotManager.isSlotUsed(slot);
export const getAvailableSlots = () => slotManager.getAvailableSlots();
export const getUsedSlots = () => slotManager.getUsedSlots();
export const hasAnySave = () => slotManager.hasAnySave();
export const clearSlot = (slot: SlotIndex) => slotManager.clearSlot(slot);
export const clearActiveSlot = () => slotManager.clearActiveSlot();
