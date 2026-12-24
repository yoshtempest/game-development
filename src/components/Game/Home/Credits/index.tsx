import { useEffect } from "react";

import { useGameControls } from "@/contexts/GameControlsContext";
import { CREDITS } from "@/data/credits";
import styles from "./styles.module.css";

type Props = {
  onClose: () => void;
};

export function Credits({ onClose }: Props) {
  const { pushControls } = useGameControls();

  // Prende o input: sem isso o L fecharia os créditos e já começaria o jogo.
  useEffect(() => {
    const close = () => {
      onClose();
      return true;
    };
    const hold = () => true;
    return pushControls({
      onConfirm: close,
      onCancel: close,
      onUp: hold,
      onDown: hold,
      onLeft: hold,
      onRight: hold,
    });
  }, [pushControls, onClose]);

  return (
    <div className={styles.overlay} role="dialog" aria-label="Créditos">
      <div className={styles.panel}>
        {CREDITS.map(({ title, lines }) => (
          <section key={title}>
            <h2>{title}</h2>
            {lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </section>
        ))}
        <button type="button" onClick={onClose}>
          Voltar
        </button>
      </div>
    </div>
  );
}
