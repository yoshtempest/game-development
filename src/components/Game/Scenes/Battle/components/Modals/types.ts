import type { CharacterId } from "@/data/characters/list";
import type { ReplayData, ReplayFrame } from "@/utils/types/replay";
import type { SceneShotData } from "../SceneShot/capture";
import type { TitlesData } from "@/utils/types/player/titles";

export type Props = {
  showClear: boolean;
  isTraining: boolean;
  showOutro: "victory" | "defeat" | null;
  /** Fase em que só o NPC está em cena, antes do outro do player. */
  showNpcOutro: boolean;
  /** Só alfas e bosses (ou acima) montam o BattleOutro. */
  hasBattleOutro: boolean;
  handleCloseOutro: () => void;
  /** Fecha a fala do NPC e abre o outro do player. */
  handleCloseNpcOutro: () => void;
  playerCharacter: CharacterId;
  showHighlight: boolean;
  highlightData: ReplayData | null;
  /** Cena guardada junto de um quadro do destaque. */
  getSceneShot: (frame: ReplayFrame) => SceneShotData | undefined;
  handleCloseHighlight: () => void;
  showVictory: boolean;
  npcType: string;
  npcLevel: number;
  xpReward: number;
  lastRewards: RewardInfo | null;
  handleContinue: () => void;
  skipVictoryDelay: boolean;
  victoryElapsed: number;
  bestTime: number;
  getReplayData: () => ReplayData | null;
  isAlfa: boolean;
  /** PvP não tem NPC: o outro mostra só o lado do player. */
  isPvp: boolean;
  titleProgressSnapshot: TitlesData["progress"];
  showDefeat: boolean;
  handleRetry: () => void;
  navigate: (n: number) => void;
  defeatProgress: number;
  defeatElapsed: number;
  defeatCoinLoss: number;
  showRetry: boolean;
};
