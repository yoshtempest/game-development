import type { ReactNode } from "react";

import styles from "./styles.module.css";

type Props = {
  id: string;
  name: string;
  owned: number;
  typeLabel: string;
  typeColor?: string;
  ariaLabel: string;
  title?: string;
  /** Recebe a classe que dimensiona a arte dentro do card. */
  renderImage: (className: string | undefined) => ReactNode;
  onAdd: () => void;
};

/**
 * Card de catálogo usado pelas três abas. A arte muda por aba (sprite de item,
 * ícone de slot ou sprite de pet), por isso é um render prop; o resto do layout
 * e as classes de dimensão ficam aqui para não duplicar CSS.
 */
export function AdminCard({
  id,
  name,
  owned,
  typeLabel,
  typeColor,
  ariaLabel,
  title,
  renderImage,
  onAdd,
}: Props) {
  return (
    <button
      className={styles.item}
      type="button"
      onClick={onAdd}
      title={title}
      aria-label={ariaLabel}
    >
      <span className={styles.itemTop}>
        {renderImage(styles.itemImage)}
        {owned > 0 && <span className={styles.owned}>x{owned}</span>}
      </span>

      <span className={styles.itemName}>{name}</span>

      <span className={styles.itemMeta}>
        <span
          className={styles.itemType}
          style={typeColor ? { color: typeColor } : undefined}
        >
          {typeLabel}
        </span>
        <span className={styles.itemId}>{id}</span>
      </span>

      <span className={styles.itemAction}>Pegar 1x</span>
    </button>
  );
}
