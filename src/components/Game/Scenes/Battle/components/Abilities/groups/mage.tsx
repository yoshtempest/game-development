import { MageElementButton } from "@/components/Game/Battle/Buttons/Mage/Element";
import { MageSpellButton } from "@/components/Game/Battle/Buttons/Mage/Spell";
import { isMageCharacter } from "@/data/characters/mage/elements";
import type { AbilityGroupProps } from "./types";

/** Botões dos magos (Camy Kaze e Levi): seletor de elemento e o kit dele. */
export function MageGroup({
  scene,
  abilitySlotsRef,
  controlsDisabled,
  isLocked,
  battleMana,
}: AbilityGroupProps) {
  const { player, mageElements, mageSpells } = scene;
  if (!isMageCharacter(player.character)) return null;

  const spells = mageSpells.buttons.filter(({ spell }) => !isLocked(spell.id));

  abilitySlotsRef.current.push({
    click: mageElements.openSelector,
    disabled: controlsDisabled,
    hold: false,
    label: "O seletor de elementos",
  });
  for (const { spell, usable, charge, cost, reason } of spells) {
    const hold = spell.shape.kind === "channelHeal";
    abilitySlotsRef.current.push({
      click: () => mageSpells.cast(spell),
      press: () => mageSpells.startHeal(spell),
      release: mageSpells.stopHeal,
      disabled: controlsDisabled || !usable,
      hold,
      abilityId: spell.id,
      remaining: charge.remaining,
      reason:
        reason ??
        (battleMana && battleMana.playerMana < cost
          ? `${spell.name} custa ${cost} de mana neste nível de carga.`
          : undefined),
    });
  }

  return (
    <>
      <MageElementButton
        elements={mageElements.elements}
        disabled={controlsDisabled}
        onClick={mageElements.openSelector}
      />
      {spells.map((state) => (
        <MageSpellButton
          key={state.spell.id}
          state={state}
          elements={mageElements.elements}
          disabled={controlsDisabled || !state.usable}
          onClick={() =>
            state.spell.shape.kind === "channelHeal"
              ? mageSpells.startHeal(state.spell)
              : mageSpells.cast(state.spell)
          }
          onRelease={mageSpells.stopHeal}
        />
      ))}
    </>
  );
}
