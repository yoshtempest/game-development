import { useEffect, useRef } from "react";
import type { LucideIcon } from "lucide-react";

import styles from "./styles.module.css";

type Props = {
  label: string;
  /** Estado atual, à direita. Sem ele a linha é uma ação simples. */
  value?: string;
  /** Desligado: o valor fica apagado, para achar o que está ligado de relance. */
  isOff?: boolean;
  icon?: LucideIcon;
  isSelected: boolean;
  onActivate: () => void;
};

/** Linha das abas em lista da Config: nome à esquerda, estado à direita. */
export function SettingRow({
  label,
  value,
  isOff = false,
  icon: Icon,
  isSelected,
  onActivate,
}: Props) {
  const rowRef = useRef<HTMLButtonElement>(null);

  // No teclado a linha pode estar abaixo da dobra do painel.
  useEffect(() => {
    if (isSelected) rowRef.current?.scrollIntoView({ block: "nearest" });
  }, [isSelected]);

  return (
    <button
      ref={rowRef}
      type="button"
      tabIndex={-1}
      className={`${styles.row} ${isSelected ? styles.selected : ""}`}
      onClick={onActivate}
    >
      {Icon && <Icon className={styles.icon} aria-hidden />}
      <span className={styles.label}>{label}</span>
      {value && (
        <strong className={`${styles.value} ${isOff ? styles.off : ""}`}>
          {value}
        </strong>
      )}
    </button>
  );
}
