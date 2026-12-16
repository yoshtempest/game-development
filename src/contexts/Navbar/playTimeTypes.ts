import type { Character } from "@/utils/types/player/player";

import type { BattleTimeData, PlayTimeData, VisitedData } from "./playTimeStorage";

export type PlayTimeStateContextType = {
  playTime: PlayTimeData;
  battleTime: BattleTimeData;
  visited: VisitedData;
  loginDays: number;
  firstLoginDate: string;
  getTotalPlayTime: () => number;
  getTotalBattleTime: () => number;
  getVisitedCount: (character: Character) => number;
};

export type PlayTimeActionsContextType = {
  addBattleTime: (character: Character, seconds: number) => void;
  recordTile: (route: string, x: number, y: number) => void;
};

export type PlayTimeContextType = PlayTimeStateContextType &
  PlayTimeActionsContextType;
