import type { BattleNet } from "@/hooks/battle/useBattleNet";
import type { useNpcAI } from "@/hooks/battle/npc/ai/useAi";
import type { useBattleSystem } from "@/hooks/battle/main/battleSystem/useSystem";

/** Estado do jogador na arena: 10 Hz além das mudanças de estado. */
export const PLAYER_STATE_INTERVAL_MS = 100;

/**
 * Sem mudança nenhuma o jogador ainda manda este heartbeat: é o que mantém
 * `remoteFresh` verdadeiro no outro lado (queda de rede não vira "morto").
 */
export const PLAYER_STATE_HEARTBEAT_MS = 1000;

/**
 * Os campos fixos (maxHp/armadura/nome/personagem) viajam só quando mudam —
 * mas um cliente que entrou depois do primeiro pacote nunca os veria. Reenviá-los
 * a cada 1 s faz o parceiro que chega atrasado se completar sozinho, sem voltar
 * a repeti-los 10 vezes por segundo.
 */
export const PLAYER_STATE_STATIC_REFRESH_MS = 1000;

export type OnlineBattleProps = {
  player: Player;
  npc: ReturnType<typeof useNpcAI>;
  battle: ReturnType<typeof useBattleSystem>;
  net: BattleNet;
  handleRetry: () => void;
  handleContinue: () => void;
  showVictoryBase: boolean;
  showDefeatBase: boolean;
  xpReward: number;
  lastRewards: unknown;
  battleLeaderId?: string;
  isPvp?: boolean;
  /** Batalha 2v1 (ver `BattleCoop.active`). */
  coopActive?: boolean;
  /** Derrota local do guest quando o líder anuncia a derrota da dupla. */
  runCoopDefeat?: () => void;
  /**
   * Sequência do O Abençoado em curso no jogador local: golpes do líder que
   * deslocam o player (empurrão, puxão, investida, arremesso, arrasto,
   * agarrão) são ignorados para não cancelar a coreografia.
   */
  honoredSequence?: boolean;
};
