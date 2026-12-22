import { AbilityButton } from "@/components/Game/Battle/Buttons/AbilityButton";
import {
  MAGE_ELEMENT_LABELS,
  getMageGradient,
  type MageElement,
} from "@/data/characters/mage/elements";

import styles from "./styles.module.css";

type Props = {
  elements: readonly MageElement[];
  disabled?: boolean;
  onClick: () => void;
};

const elementClasses: CustomAbilityClasses = { button: styles.button };

/** Botão que abre o seletor de elementos do mago e mostra os que estão em uso. */
export function MageElementButton({
  elements,
  disabled = false,
  onClick,
}: Props) {
  const label = elements.map((e) => MAGE_ELEMENT_LABELS[e]).join(" + ");
  return (
    <AbilityButton
      type="custom"
      customClasses={elementClasses}
      disabled={disabled}
      onClick={onClick}
      title={`Elemento: ${label}`}
      style={{ background: getMageGradient(elements) }}
      renderExtra={{
        afterLabel: <span className={styles.name}>{label}</span>,
      }}
    />
  );
}
