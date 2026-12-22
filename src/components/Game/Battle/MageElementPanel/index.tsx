import { useState } from "react";

import {
  MAGE_ELEMENTS,
  MAGE_ELEMENT_LABELS,
  MAX_MAGE_ELEMENTS,
  getFusionCostMultiplier,
  getMageGradient,
  type MageElement,
} from "@/data/characters/mage/elements";

import styles from "./styles.module.css";

type Props = {
  open: boolean;
  current: readonly MageElement[];
  onConfirm: (elements: readonly MageElement[]) => void;
  onClose: () => void;
};

/** Montado só com o seletor aberto, para o rascunho nascer da escolha atual. */
export function MageElementPanel({ open, ...props }: Props) {
  return open ? <PanelContent {...props} /> : null;
}

/**
 * Seletor de elementos do mago (issue #726). Tocar marca ou desmarca; só o
 * "Confirmar" aplica, porque dá para escolher mais de um. A ordem do toque
 * importa: o primeiro é o elemento principal.
 */
function PanelContent({ current, onConfirm, onClose }: Omit<Props, "open">) {
  const [draft, setDraft] = useState<readonly MageElement[]>(current);

  function toggle(element: MageElement) {
    setDraft((prev) => {
      if (prev.includes(element)) return prev.filter((e) => e !== element);
      return prev.length >= MAX_MAGE_ELEMENTS ? prev : [...prev, element];
    });
  }

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <h2 className={styles.title}>
          Escolha até {MAX_MAGE_ELEMENTS} elementos
        </h2>
        <div className={styles.grid}>
          {MAGE_ELEMENTS.map((element) => {
            const order = draft.indexOf(element);
            return (
              <button
                key={element}
                type="button"
                className={styles.element}
                aria-pressed={order >= 0}
                disabled={order < 0 && draft.length >= MAX_MAGE_ELEMENTS}
                style={{ background: getMageGradient([element]) }}
                onClick={() => toggle(element)}
              >
                <span>{MAGE_ELEMENT_LABELS[element]}</span>
                {order >= 0 && <b className={styles.order}>{order + 1}</b>}
              </button>
            );
          })}
        </div>
        <p className={styles.cost}>
          {draft.length > 1
            ? `Fusão: magias de ${MAGE_ELEMENT_LABELS[draft[0] ?? "Pyrus"]} com as propriedades dos ${draft.length} elementos. Custo de mana ${getFusionCostMultiplier(draft.length).toLocaleString("pt-BR")}x.`
            : "Escolha mais de um para fundir as propriedades."}
        </p>
        <button
          type="button"
          className={styles.confirm}
          disabled={draft.length === 0}
          onClick={() => onConfirm(draft)}
        >
          Confirmar
        </button>
      </div>
    </div>
  );
}
