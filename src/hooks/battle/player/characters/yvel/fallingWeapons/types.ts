import type { RefObject } from "react";

import type { YvelWeapon } from "@/data/characters/yvel/yvelWeapons";

export type YvelFallingWeapon = {
  id: number;
  weapon: YvelWeapon;
  x: number;
  y: number;
  /** Inclinação da arma, em graus. */
  spin: number;
  /** Tempo já passado no chão; 0 enquanto cai. */
  groundedMs: number;
};

export type Props = {
  /** Janela do domínio aberta. */
  active: boolean;
  player: { x: number; y: number };
  weapon: YvelWeapon | undefined;
  equipWeapon: (weapon: YvelWeapon) => boolean;
  isPausedRef: RefObject<boolean>;
  battleEndedRef: RefObject<boolean>;
  playSound: (sound: SoundId) => void;
};

export type YvelFallingWeaponsApi = {
  weapons: readonly YvelFallingWeapon[];
  /** Arma ao alcance da mão agora; o botão de pegar só existe com ela. */
  reachable: YvelFallingWeapon | null;
  /** Pega a arma ao alcance e larga no chão a que estava na mão. */
  grab: () => void;
};
