import type { CharactersProgress } from "@/data/characters/defaultProgress";
import type { InventoryItem } from "@/utils/types/player/inventory";
import { getRouteToSave } from "@/gameRules/home/resumeRoute";
import { storage } from "./storageService";
import { slotManager, slotKeyFor, type SlotIndex } from "./slotManager";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

type SaveStatusListener = (status: SaveStatus) => void;
const saveStatusListeners = new Set<SaveStatusListener>();
let lastSaveStatus: SaveStatus = "idle";

function notifySaveStatus(status: SaveStatus) {
  lastSaveStatus = status;
  saveStatusListeners.forEach((fn) => fn(status));
}

export function subscribeSaveStatus(listener: SaveStatusListener): () => void {
  saveStatusListeners.add(listener);
  listener(lastSaveStatus);
  return () => {
    saveStatusListeners.delete(listener);
  };
}

export function getSaveStatus(): SaveStatus {
  return lastSaveStatus;
}

type ManualSaveListener = () => void;
const manualSaveListeners = new Set<ManualSaveListener>();

/** Pede ao GameApp para montar e persistir o snapshot atual. */
export function requestManualSave() {
  manualSaveListeners.forEach((fn) => fn());
}

export function subscribeManualSave(listener: ManualSaveListener): () => void {
  manualSaveListeners.add(listener);
  return () => {
    manualSaveListeners.delete(listener);
  };
}

export type SaveData = {
  lastRoute: string;
  inventory: InventoryItem[];
  quests: Quest[];
  playerClass: PlayerClass;
  character: string;
  progress?: CharactersProgress;
  /**
   * Resumo que os outros jogadores veem (issue #617). Vai só para a nuvem: no
   * aparelho o progresso e o tempo de jogo têm chaves próprias.
   */
  profile?: { levels: Record<string, number>; playTime: number };
  /** Epoch ms do último salvamento local (opcional para compat com saves antigos). */
  savedAt?: number;
};

type TokenProvider = () => string | null;

/**
 * Snapshot de save (rota + inventário + quests + personagem) e sync na
 * nuvem. Dependências injetadas no constructor; wrappers standalone no
 * fim do arquivo mantêm a API antiga de módulo.
 */
export class SaveService {
  private readonly apiBase: string;
  private readonly tokenProvider: TokenProvider;

  constructor(
    apiBase: string = "/api",
    tokenProvider: TokenProvider = () => localStorage.getItem("jomasio_token"),
  ) {
    this.apiBase = apiBase;
    this.tokenProvider = tokenProvider;
  }

  // --- Local storage ---

  saveGame(data: SaveData) {
    const key = slotManager.slotKey("game_save");
    // Backup rotativo: preserva o snapshot anterior antes de sobrescrever.
    try {
      const previous = localStorage.getItem(key);
      if (previous) localStorage.setItem(`${key}_backup`, previous);
    } catch {
      // backup é best-effort; não bloqueia o save
    }
    const payload: SaveData = {
      ...data,
      lastRoute: getRouteToSave(data.lastRoute, this.loadGame()?.lastRoute),
      savedAt: Date.now(),
    };
    storage.saveCompressed(key, payload);
    notifySaveStatus("saved");
  }

  loadGame(): SaveData | null {
    return storage.loadCompressed<SaveData>(slotManager.slotKey("game_save"));
  }

  hasSave() {
    return slotManager.hasAnySave();
  }

  deleteSave() {
    storage.removeKey(slotManager.slotKey("game_save"));
  }

  loadGameForSlot(slot: SlotIndex): SaveData | null {
    return storage.loadCompressed<SaveData>(
      slotManager.slotKeyFor(slot, "game_save"),
    );
  }

  getPlayTimeForSlot(slot: SlotIndex): number {
    try {
      const raw = localStorage.getItem(slotKeyFor(slot, "play_time"));
      if (!raw) return 0;
      const data = JSON.parse(raw) as { playTime?: Record<string, number> };
      if (!data.playTime) return 0;
      return Object.values(data.playTime).reduce((sum, t) => sum + (t ?? 0), 0);
    } catch {
      return 0;
    }
  }

  // --- Cloud sync ---

  async saveGameToCloud(data: SaveData): Promise<void> {
    notifySaveStatus("saving");
    try {
      await this.request("PUT", "/save", { data: { ...data, savedAt: data.savedAt ?? Date.now() } });
      notifySaveStatus("saved");
    } catch (err) {
      // Cloud é opcional: falha não deve assustar nem bloquear o save local.
      console.warn("Falha ao salvar na nuvem:", err);
      notifySaveStatus("saved");
    }
  }

  async loadGameFromCloud(): Promise<SaveData | null> {
    try {
      const res = await this.request<{ data: unknown }>("GET", "/save");
      if (!res.data) return null;
      return res.data as SaveData;
    } catch {
      return null;
    }
  }

  private async request<T>(
    method: string,
    path: string,
    body?: unknown,
  ): Promise<T> {
    const token = this.tokenProvider();
    if (!token) throw new Error("Não autenticado");

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };

    const res = await fetch(`${this.apiBase}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const json = (await res.json()) as T;

    if (!res.ok) {
      const err = json as { error?: string };
      throw new Error(err.error || "Erro na requisição");
    }

    return json;
  }
}

export const saveService = new SaveService();

export const saveGame = (data: SaveData): void => saveService.saveGame(data);
export const loadGame = (): SaveData | null => saveService.loadGame();
export const hasSave = (): boolean => saveService.hasSave();
export const deleteSave = (): void => saveService.deleteSave();
export const loadGameForSlot = (slot: SlotIndex): SaveData | null =>
  saveService.loadGameForSlot(slot);
export const getPlayTimeForSlot = (slot: SlotIndex): number =>
  saveService.getPlayTimeForSlot(slot);
export const saveGameToCloud = async (data: SaveData): Promise<void> =>
  saveService.saveGameToCloud(data);
export const loadGameFromCloud = (): Promise<SaveData | null> =>
  saveService.loadGameFromCloud();
