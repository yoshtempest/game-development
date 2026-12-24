import { useEffect, useState } from "react";

import { useStableCallback } from "@/hooks/useStableCallback";
import {
  REMAPPABLE_KEYS,
  getBoundKey,
} from "@/gameRules/controls/keyBindings";
import {
  captureKeyFor,
  keyBindingsStore,
  resetKeyBindings,
} from "@/utils/keyBindings";
import {
  cycleFontScale,
  readabilityStore,
  toggleHighContrast,
} from "@/utils/readability";
import {
  reducedEffectsStore,
  toggleReducedEffects,
} from "@/utils/reducedEffects";
import styles from "./styles.module.css";

type Props = {
  selectedIndex: number;
  isOnTab: boolean;
  onSelect: (index: number) => void;
  /** Recebe a ação da linha, para o confirmar do teclado chamar a mesma. */
  registerConfirm: (confirm: (index: number) => void) => void;
};

type Row = { id: string; label: string; value?: string; onConfirm: () => void };

/** Texto, contraste, efeitos e teclas (issue #546). */
export function AccessibilityTab({
  selectedIndex,
  isOnTab,
  onSelect,
  registerConfirm,
}: Props) {
  const { fontScale, isHighContrast } = readabilityStore.useValue();
  const isReducedEffects = reducedEffectsStore.useValue();
  const bindings = keyBindingsStore.useValue();
  const [waiting, setWaiting] = useState<string | null>(null);

  const rows: Row[] = [
    {
      id: "font",
      label: "Tamanho do texto",
      value: `${Math.round(fontScale * 100)}%`,
      onConfirm: cycleFontScale,
    },
    {
      id: "contrast",
      label: "Alto contraste",
      value: isHighContrast ? "ON" : "OFF",
      onConfirm: toggleHighContrast,
    },
    {
      id: "effects",
      label: "Reduzir efeitos",
      value: isReducedEffects ? "ON" : "OFF",
      onConfirm: toggleReducedEffects,
    },
    ...REMAPPABLE_KEYS.map(({ key, label }) => ({
      id: key,
      label,
      value:
        waiting === key
          ? "Aperte a tecla…"
          : getBoundKey(bindings, key).toUpperCase(),
      onConfirm: () => setWaiting(key),
    })),
    { id: "reset", label: "Restaurar teclas", onConfirm: resetKeyBindings },
  ];

  const confirm = useStableCallback((index: number) => {
    rows[index]?.onConfirm();
  });

  useEffect(() => registerConfirm(confirm), [registerConfirm, confirm]);

  useEffect(() => {
    const entry = REMAPPABLE_KEYS.find(({ key }) => key === waiting);
    return entry && captureKeyFor(entry.key, () => setWaiting(null));
  }, [waiting]);

  return (
    <div className={styles.grid}>
      {rows.map(({ id, label, value }, index) => {
        const isSelected = !isOnTab && index === selectedIndex;
        return (
          <button
            key={id}
            type="button"
            tabIndex={-1}
            ref={(element) => {
              if (isSelected) element?.scrollIntoView({ block: "nearest" });
            }}
            className={`${styles.row} ${isSelected ? styles.selected : ""}`}
            onClick={() => {
              onSelect(index);
              confirm(index);
            }}
          >
            <span>{label}</span>
            {value && <strong>{value}</strong>}
          </button>
        );
      })}
      <p className={styles.note}>
        Setas, Enter, Esc e os números das habilidades não mudam. Os botões da
        tela mudam de lugar em Geral, Ajuda.
      </p>
    </div>
  );
}
