import type { Dispatch, RefObject, SetStateAction } from "react";

import type { YvelWeapon } from "@/data/characters/yvel/yvelWeapons";

/** Arma no ar depois do arremesso. */
export type YvelThrownWeapon = {
  weapon: YvelWeapon;
  x: number;
  y: number;
  facing: "left" | "right";
  /** Giro acumulado, em graus. */
  spin: number;
};

export type Props = {
  player: Player;
  setPlayer: Dispatch<SetStateAction<Player>>;
  /** Arma na mão; undefined = desarmado, e aí não há o que arremessar. */
  weapon: YvelWeapon | undefined;
  dropWeapon: () => void;
  npc: { x: number; y: number };
  summons: readonly { x: number; y: number; hp: number }[];
  isPausedRef: RefObject<boolean>;
  cooldownReduction: number;
  playSound: (sound: SoundId) => void;
  /** +carga da Expansão de Domínio (regra de toda habilidade ativa). */
  onUsed: () => void;
  freezeActionsUntilRef: RefObject<number>;
  disabledRef: RefObject<boolean>;
  battleEndedRef: RefObject<boolean>;
  /** Golpe de área do funil de dano (`useBattleDamage.handleAbilityAreaHit`). */
  areaHit: (
    abilityId: string,
    x: number,
    y: number,
    radius: number,
    multiplier: number,
  ) => void;
};

export type YvelThrowApi = {
  thrown: YvelThrownWeapon | null;
  press: () => void;
  usable: boolean;
  remaining: number;
};
