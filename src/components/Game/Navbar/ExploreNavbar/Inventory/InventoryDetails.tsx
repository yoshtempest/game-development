import type { InventoryItem } from "@/utils/types/player/inventory";

import styles from "./styles.module.css";

type Props = {
  selectedItem: InventoryItem | undefined;
  originInfo: { icon: string; label: string } | null;
  description?: string;
};

/**
 * Painel do item selecionado: descrição e origem (profissão ou classe)
 * ficam aqui para o grid mostrar só ícone e nome.
 */
export function InventoryDetails({
  selectedItem,
  originInfo,
  description,
}: Props) {
  if (!selectedItem || !originInfo) return <div className={styles.details} />;

  return (
    <div className={styles.details}>
      <img
        loading="lazy"
        decoding="async"
        className={styles.detailsIcon}
        src={originInfo.icon}
        alt=""
      />
      <div className={styles.detailsText}>
        <span className={styles.detailsLabel}>{originInfo.label}</span>
        {description && <span className={styles.description}>{description}</span>}
      </div>
    </div>
  );
}
