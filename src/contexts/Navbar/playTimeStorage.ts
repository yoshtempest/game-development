import { CHARACTERS } from "@/data/characters/list";
import type { Character } from "@/utils/types/player/player";
import { slotKey } from "@/services/save/slotManager";

const PLAY_TIME_KEY = () => slotKey("play_time");

export type PlayTimeData = Record<Character, number>;
export type BattleTimeData = Record<Character, number>;
export type VisitedData = Record<string, string[]>;

export type StoredData = {
  playTime: PlayTimeData;
  battleTime: BattleTimeData;
  visited: VisitedData;
  loginDays: number;
  lastLoginDate: string;
  firstLoginDate: string;
};

export function createRecord(defaultVal: number): PlayTimeData {
  const data = {} as PlayTimeData;
  for (const char of CHARACTERS) {
    data[char] = defaultVal;
  }
  return data;
}

export function createDefault(): StoredData {
  return {
    playTime: createRecord(0),
    battleTime: createRecord(0),
    visited: {},
    loginDays: 0,
    lastLoginDate: "",
    firstLoginDate: "",
  };
}

export function normalizeRecord(
  raw: Partial<PlayTimeData> | undefined,
  defaultVal: number,
): PlayTimeData {
  const data = createRecord(defaultVal);
  if (raw) {
    for (const char of CHARACTERS) {
      if (typeof raw[char] === "number") {
        data[char] = raw[char];
      }
    }
  }
  return data;
}

export function loadData(): StoredData {
  try {
    const raw = localStorage.getItem(PLAY_TIME_KEY());
    if (!raw) return createDefault();
    const parsed = JSON.parse(raw) as Partial<StoredData>;
    return {
      playTime: normalizeRecord(parsed.playTime, 0),
      battleTime: normalizeRecord(parsed.battleTime, 0),
      visited: parsed.visited ?? {},
      loginDays: parsed.loginDays ?? 0,
      lastLoginDate: parsed.lastLoginDate ?? "",
      firstLoginDate: parsed.firstLoginDate ?? "",
    };
  } catch {
    return createDefault();
  }
}

export function saveData(data: StoredData): void {
  try {
    localStorage.setItem(PLAY_TIME_KEY(), JSON.stringify(data));
  } catch {
    // ignore
  }
}
