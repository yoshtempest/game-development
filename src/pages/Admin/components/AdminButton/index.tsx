import type { ReactNode } from "react";

import styles from "./styles.module.css";

type Props = {
  variant?: "primary" | "ghost";
  type?: "button" | "submit";
  onClick?: () => void;
  children: ReactNode;
};

/** Botão do painel: variante dourada (ação principal) ou contorno (secundária). */
export function AdminButton({
  variant = "ghost",
  type = "button",
  onClick,
  children,
}: Props) {
  return (
    <button
      className={
        variant === "primary" ? styles.primaryButton : styles.ghostButton
      }
      type={type}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
