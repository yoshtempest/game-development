import type { RefObject } from "react";
import type { useBattleMana } from "@/contexts/Battle/BattleManaContext";
import type { AbilitySlot, Props as AbilitiesProps } from "../types";

export type SceneSlice = AbilitiesProps["scene"];
export type BattleManaLike = ReturnType<typeof useBattleMana>;

/**
 * Contrato comum dos grupos de botões da barra de habilidades. O grupo recebe
 * a cena, o ref de slots e os helpers de bloqueio; o índice do slot continua
 * casando 1:1 com a ordem em que o botão é renderizado.
 */
export type AbilityGroupProps = {
  scene: SceneSlice;
  abilitySlotsRef: RefObject<AbilitySlot[]>;
  controlsDisabled: boolean;
  isLocked: (abilityId: string) => boolean;
  battleMana: BattleManaLike;
};
