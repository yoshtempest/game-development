import { useEffect, useRef } from "react";
import type { AbilitySlot } from "@/components/Game/Scenes/Battle/components/Abilities/types";
import type { CharacterId } from "@/data/characters/list";

type Params = {
  abilitySlotsRef: React.RefObject<AbilitySlot[]>;
  controlsDisabled: boolean;
  isBattleNavOpen: boolean;
  playerMode: string;
  playerCharacter: CharacterId;
  triggerAbilityCameraFocus: (
    characterId: CharacterId,
    abilityId: string,
  ) => boolean;
  /** Permite só o atalho do domínio durante o clash PvP. */
  domainClashActive?: boolean;
  /** Chamado quando a tecla aponta para um botão bloqueado (sem efeito). */
  onUnavailable?: (slot: AbilitySlot) => void;
};

export function useAbilityShortcuts({
  abilitySlotsRef,
  controlsDisabled,
  isBattleNavOpen,
  playerMode,
  playerCharacter,
  triggerAbilityCameraFocus,
  domainClashActive = false,
  onUnavailable,
}: Params) {
  const pressedAbilityKeysRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (playerMode !== "battle") return;
      if (isBattleNavOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (!/^[1-9]$/.test(e.key)) return;
      const idx = Number(e.key) - 1;
      const slot = abilitySlotsRef.current[idx];
      if (!slot) return;
      // Tecla já segurando uma habilidade de hold: o keydown repetido do
      // teclado não é uma tentativa nova. A guarda vem antes do `disabled`
      // porque a própria habilidade em uso deixa o slot indisponível — sem ela
      // cada repetição virava som de recusa + toast.
      if (pressedAbilityKeysRef.current.has(e.key)) return;
      if (slot.disabled) {
        onUnavailable?.(slot);
        return;
      }
      const isDomainSlot =
        slot.abilityId === "domainExpansion" || slot.abilityId === "domainBurst";
      // Sob o Machine Gama as habilidades do Babidi ficam travadas; os
      // propulsores, o laser e a autodestruição são dele e se guardam no
      // próprio press.
      const ignoresControlsLock =
        slot.abilityId === "machineGamaThrusters" ||
        slot.abilityId === "machineGamaLaser" ||
        slot.abilityId === "machineGamaSelfDestruct" ||
        (domainClashActive && isDomainSlot);
      if (controlsDisabled && !ignoresControlsLock) {
        onUnavailable?.(slot);
        return;
      }
      if (slot.hold) {
        pressedAbilityKeysRef.current.add(e.key);
        slot.press?.();
        if (slot.abilityId) {
          triggerAbilityCameraFocus(playerCharacter, slot.abilityId);
        }
      } else {
        if (e.repeat) return;
        slot.click?.();
        if (slot.abilityId) {
          triggerAbilityCameraFocus(playerCharacter, slot.abilityId);
        }
      }
    }

    function handleKeyUp(e: KeyboardEvent) {
      if (!/^[1-9]$/.test(e.key)) return;
      if (!pressedAbilityKeysRef.current.has(e.key)) return;
      pressedAbilityKeysRef.current.delete(e.key);
      const idx = Number(e.key) - 1;
      const slot = abilitySlotsRef.current[idx];
      slot?.release?.();
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [
    controlsDisabled,
    isBattleNavOpen,
    playerMode,
    playerCharacter,
    triggerAbilityCameraFocus,
    domainClashActive,
    onUnavailable,
    abilitySlotsRef,
  ]);
}
