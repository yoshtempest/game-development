import { useEffect, useRef, useState } from "react";

import { useGameControlsLayer } from "@/hooks/game/useGameControlsLayer";
import { useMenuSFX } from "@/hooks/menu/useMenuSFX";
import { useLatestRef } from "@/hooks/useLatestRef";
import { formatCompactNumber } from "@/utils/formatCompactNumber";
import { hideBrokenImage } from "@/utils/hideBrokenImage";
import { coinPath } from "@/utils/paths";

import styles from "./styles.module.css";

export type ShopEntry = {
  id: string;
  name: string;
  image?: string;
  description?: string;
  /** Em kwanzas. Ausente = a linha não mexe em dinheiro. */
  price?: number;
  /** Texto curto à direita do nome: quantidade na mochila, nível… */
  note?: string;
  /** Não dá para escolher agora; continua na lista para o jogador saber. */
  disabled?: boolean;
};

type Props = {
  title: string;
  subtitle: string;
  /** Ausente = a lista não mexe em dinheiro. */
  coins?: number;
  entries: readonly ShopEntry[];
  actionLabel: string;
  emptyText: string;
  onSelect: (id: string) => void;
  onClose: () => void;
};

/**
 * Balcão das lojas de Bocaina. Só mostra a lista e devolve a escolha: preço,
 * mochila e efeito são de quem abre.
 */
export function ShopPanel({
  title,
  subtitle,
  coins,
  entries,
  actionLabel,
  emptyText,
  onSelect,
  onClose,
}: Props) {
  const [cursor, setCursor] = useState(0);
  const listRef = useRef<HTMLUListElement | null>(null);
  const { playMove, playClose } = useMenuSFX();

  // Vender a última unidade encurta a lista com o cursor no fim.
  const index = Math.min(cursor, Math.max(0, entries.length - 1));

  const hasImages = entries.some(({ image }) => image);

  function move(step: number) {
    if (entries.length === 0) return true;
    playMove();
    setCursor((index + step + entries.length) % entries.length);
    return true;
  }

  function select(at: number) {
    const entry = entries[at];
    if (entry && !entry.disabled) onSelect(entry.id);
    return true;
  }

  function close() {
    playClose();
    onClose();
    return true;
  }

  const moveRef = useLatestRef(move);
  const selectRef = useLatestRef(() => select(index));
  const closeRef = useLatestRef(close);

  useGameControlsLayer(
    {
      onUp: () => moveRef.current(-1),
      onDown: () => moveRef.current(1),
      onLeft: () => true,
      onRight: () => true,
      onConfirm: () => selectRef.current(),
      onCancel: () => closeRef.current(),
      blockGlobalOpen: true,
    },
    [],
  );

  useEffect(() => {
    listRef.current?.children[index]?.scrollIntoView({ block: "nearest" });
  }, [index]);

  return (
    <div className={styles.overlay}>
      <section className={styles.panel}>
        <header className={styles.header}>
          <div className={styles.heading}>
            <h2 className={styles.title}>{title}</h2>
            <p className={styles.subtitle}>{subtitle}</p>
          </div>
          {coins !== undefined && (
            <span className={styles.coins}>
              <img src={coinPath("kwanzas.webp")} alt="Kwanzas" />
              {formatCompactNumber(coins)}
            </span>
          )}
          <button
            type="button"
            className={styles.close}
            aria-label="Fechar"
            onClick={close}
          >
            ✕
          </button>
        </header>

        {entries.length === 0 ? (
          <p className={styles.empty}>{emptyText}</p>
        ) : (
          <ul className={styles.list} ref={listRef}>
            {entries.map((entry, i) => (
              <li
                key={entry.id}
                className={`${styles.entry} ${i === index ? styles.entrySelected : ""}`}
                onPointerDown={() => setCursor(i)}
              >
                {hasImages && (
                  <span className={styles.icon}>
                    {entry.image && (
                      <img src={entry.image} alt="" onError={hideBrokenImage} />
                    )}
                  </span>
                )}
                <span className={styles.info}>
                  <span className={styles.name}>
                    {entry.name}
                    {entry.note && (
                      <span className={styles.note}>{entry.note}</span>
                    )}
                  </span>
                  {entry.description && (
                    <span className={styles.description}>
                      {entry.description}
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  className={styles.action}
                  disabled={entry.disabled}
                  onClick={() => select(i)}
                >
                  {actionLabel}
                  {entry.price !== undefined && (
                    <span className={styles.price}>
                      <img src={coinPath("kwanzas.webp")} alt="kwanzas" />
                      {formatCompactNumber(entry.price)}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
