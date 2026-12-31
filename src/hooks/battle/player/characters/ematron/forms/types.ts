import type { Dispatch, RefObject, SetStateAction } from "react";
import type { BattleManaApi } from "@/contexts/Battle/BattleManaContext";
import type { SsjStage } from "@/data/characters/ematron/forms";
import type { EmatronForms } from "@/gameRules/battle/characters/ematron/forms";

/**
 * Estado das formas. Mora no `useBattlePresentation`, montado antes do funil
 * de dano: a armadura e o dano precisam dele, e o hook das habilidades vem
 * só depois.
 */
export type EmatronFormsState = {
  forms: EmatronForms;
  setForms: Dispatch<SetStateAction<EmatronForms>>;
};

export type Props = EmatronFormsState & {
  player: Player;
  setPlayer: Dispatch<SetStateAction<Player>>;
  level: number;
  battleManaRef: RefObject<BattleManaApi | null>;
  freezeActionsUntilRef: RefObject<number>;
  isPausedRef: RefObject<boolean>;
  battleEndedRef: RefObject<boolean>;
  disabledRef: RefObject<boolean>;
  cooldownReduction: number;
  playSound: (sound: SoundId) => void;
  onUsed: () => void;
};

export type EmatronFormsApi = {
  forms: EmatronForms;
  ssjPress: () => void;
  ssjUsable: boolean;
  /** Segundos de cooldown. */
  ssjRemaining: number;
  /** Próximo estágio SSJ alcançável no nível atual, ou null se no teto. */
  nextSsjStage: SsjStage | null;
  /** Maior estágio SSJ desbloqueado no nível atual (0 se < Nv 15). */
  maxSsjStage: SsjStage;
  kaiokenPress: () => void;
  kaiokenUsable: boolean;
};
