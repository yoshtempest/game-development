import { AbilityButton } from "@/components/Game/Battle/Buttons/AbilityButton";
import {
  getMageGradient,
  type MageElement,
} from "@/data/characters/mage/elements";
import type { MageSpellButtonState } from "@/hooks/battle/player/characters/mage/types";
import { magicIconPath } from "@/utils/paths";

import styles from "./styles.module.css";

type Props = {
  state: MageSpellButtonState;
  elements: readonly MageElement[];
  disabled: boolean;
  onClick: () => void;
  /** Só a magia de segurar usa: soltar o botão encerra. */
  onRelease: () => void;
};

const spellClasses: CustomAbilityClasses = { button: styles.button };

/**
 * Botão de uma magia. O ícone fica por cima do gradiente do elemento: sem a
 * arte, o botão mostra só a cor e o nome.
 */
export function MageSpellButton({
  state,
  elements,
  disabled,
  onClick,
  onRelease,
}: Props) {
  const { spell, remaining } = state;
  const hold = spell.shape.kind === "channelHeal";
  const name = <span className={styles.name}>{spell.name}</span>;
  return (
    <AbilityButton
      type={hold ? "hold" : "standard"}
      ready={remaining <= 0}
      remaining={remaining}
      disabled={disabled}
      onClick={onClick}
      onPress={onClick}
      onRelease={onRelease}
      title={`${spell.name} (${spell.cost} de mana)`}
      customClasses={spellClasses}
      style={{
        background: `url("${magicIconPath(spell.id)}") center / cover no-repeat, ${getMageGradient(elements)}`,
      }}
      renderExtra={hold ? { beforeLabel: name } : { afterLabel: name }}
    />
  );
}
