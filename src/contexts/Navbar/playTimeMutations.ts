import { CHARACTERS } from "@/data/characters/list";
import type { Character } from "@/utils/types/player/player";
import type { StoredData } from "./playTimeStorage";

export function incrementCharacterPlayTime(
  data: StoredData,
  char: Character,
): StoredData {
  return {
    ...data,
    playTime: {
      ...data.playTime,
      [char]: data.playTime[char] + 1,
    },
  };
}

export function addCharacterBattleTime(
  data: StoredData,
  char: Character,
  seconds: number,
): StoredData {
  return {
    ...data,
    battleTime: {
      ...data.battleTime,
      [char]: data.battleTime[char] + seconds,
    },
  };
}

/**
 * Registra um tile visitado; devolve o próprio `data` quando já foi visitado
 * (permite ao chamador não salvar sem mudança).
 */
export function addVisitedTile(
  data: StoredData,
  char: Character,
  route: string,
  x: number,
  y: number,
): StoredData {
  const key = `${route}:${x},${y}`;
  const charVisited = data.visited[char] ?? [];
  if (charVisited.includes(key)) return data;
  return {
    ...data,
    visited: {
      ...data.visited,
      [char]: [...charVisited, key],
    },
  };
}

/** Aplica a contagem de login diário; `changed=false` quando já contou hoje. */
export function applyDailyLogin(
  data: StoredData,
  today: string,
): { data: StoredData; changed: boolean } {
  if (data.lastLoginDate === today) return { data, changed: false };
  const isFirstLogin = data.loginDays === 0;
  return {
    changed: true,
    data: {
      ...data,
      loginDays: data.loginDays + 1,
      lastLoginDate: today,
      firstLoginDate: isFirstLogin ? today : data.firstLoginDate,
    },
  };
}

export function totalPlayTime(data: StoredData): number {
  let total = 0;
  for (const char of CHARACTERS) total += data.playTime[char];
  return total;
}

export function totalBattleTime(data: StoredData): number {
  let total = 0;
  for (const char of CHARACTERS) total += data.battleTime[char];
  return total;
}
