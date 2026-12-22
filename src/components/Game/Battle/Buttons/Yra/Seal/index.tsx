import { AbilityButton } from "@/components/Game/Battle/Buttons/AbilityButton";

import styles from "./styles.module.css";

type Props = {
  label: string;
  title: string;
  image: string;
  /** Segundos de recarga da magia que o selo dispara. */
  remaining?: number;
  /** Selos abertos: o "Preparar" fica marcado e fecha no próximo toque. */
  open?: boolean;
  disabled: boolean;
  onClick: () => void;
};

/** Selo da Yra: o "Preparar" e cada opção que ele abre. */
export function YraSealButton({
  label,
  title,
  image,
  remaining = 0,
  open = false,
  disabled,
  onClick,
}: Props) {
  return (
    <AbilityButton
      type="standard"
      ready={remaining <= 0}
      remaining={remaining}
      disabled={disabled}
      onClick={onClick}
      title={title}
      image={image}
      imageSize="contain"
      className={open ? styles.open : undefined}
      renderExtra={{
        afterLabel: <span className={styles.name}>{label}</span>,
      }}
    />
  );
}
