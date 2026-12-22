import type { NavigateFunction } from "react-router";
import type { BattleMapConfig } from "@/utils/types/maps/battle";

export type BattleCtx = {
  setFlag: (flag: FlagId) => void;
  navigate: NavigateFunction;
};

export type BattleConfig = {
  npcType: string;
  redirectTo?: string;
  onVictory?: (ctx: BattleCtx) => void;
  victoryDescription: string;
  background: string;
  audioSrc: string;
  introAudioSrc?: string;
  /**
   * Pedras/plataformas da arena (`data/battle/maps.ts`). Ausente = arena
   * plana de sempre. Só entra em battle de NPC terrestre: boss que voa,
   * cava ou teleporta controla o próprio `y` e ignoraria o terreno.
   */
  map?: BattleMapConfig;
  /**
   * Batalha fora do chão: liga os traços de movimento no fundo. No chão eles
   * se confundem com os ataques do inimigo, então ausente = sem traços.
   */
  airborne?: boolean;
};

