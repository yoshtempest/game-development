import type { Dispatch, RefObject, SetStateAction } from "react";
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
  /** Segundos que faltam da transformação. */
  ssjActiveSeconds: number;
  kaiokenPress: () => void;
  kaiokenUsable: boolean;
};
