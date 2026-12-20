import type { AbilityGroupProps } from "./types";

/** Botão do Sigilo da Drika. */
export function DrikaGroup({
  scene,
  abilitySlotsRef,
  controlsDisabled,
  isLocked,
}: AbilityGroupProps) {
  const { player, openSigilo } = scene;
  if (player.character !== "drika" || isLocked("sigilo")) return null;

  abilitySlotsRef.current.push({
    click: () => openSigilo?.(),
    disabled: controlsDisabled,
    hold: false,
    abilityId: "sigilo",
  });
  return (
    <button
      type="button"
      className="abilityButton"
      disabled={controlsDisabled}
      onClick={() => openSigilo?.()}
    >
      Sigilo
    </button>
  );
}
