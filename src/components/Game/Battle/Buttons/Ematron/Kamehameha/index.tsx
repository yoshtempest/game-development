import { playerPathEmatronHabilities } from "@/utils/paths";

import styles from "./styles.module.css";
import { AbilityButton } from "@/components/Game/Battle/Buttons/AbilityButton";

type Props = {
  disabled?: boolean;
  onClick: () => void;
};

/**
 * Botão do Kamehameha do Ematron: press dispara a carga (2.8s no sprite
 * `chargingKamehameha.webp`) e o efeito (`kamehamehaEffect.webp`, 2s) dispara em
 * direção da face. Enquanto a habilidade está em curso o player não pode agir.
 */
const kamehamehaClasses: CustomAbilityClasses = {
  button: styles.button,
  label: styles.label,
};

export function EmatronKamehamehaButton({ disabled = false, onClick }: Props) {

  return (
    <AbilityButton
      type="custom"
      customClasses={kamehamehaClasses}
      // label="KAMEHAMEHA"
      disabled={disabled}
      onClick={onClick}
      image={playerPathEmatronHabilities("kamehameha/background.webp")}
      title="Kamehameha: carregue por 2.8s no sprite chargingKamehameha e o efeito dispara causando dano contínuo e empurrando o inimigo."
    />
  );
}
