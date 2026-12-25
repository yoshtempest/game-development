import { useEffect } from "react";
import { useTouchControlsLayout } from "@/contexts/TouchControlsLayoutContext";
import styles from "./touchControlsEditor.module.css";

export function TouchControlsEditor() {
  const { isEditing, stopEditing, resetLayout, mirrorLayout } = useTouchControlsLayout();

  useEffect(() => {
    if (!isEditing) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" || e.key === "Enter") {
        e.preventDefault();
        stopEditing();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isEditing, stopEditing]);

  if (!isEditing) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.panel}>
        <p className={styles.title}>Posicionar controles</p>
        <p className={styles.hint}>Arraste o direcional e cada botão para onde quiser.</p>
        <div className={styles.actions}>
          <button type="button" className={styles.button} onClick={resetLayout}>
            Resetar
          </button>
          <button type="button" className={styles.button} onClick={mirrorLayout}>
            Inverter lados (canhoto)
          </button>
          <button type="button" className={`${styles.button} ${styles.primary}`} onClick={stopEditing}>
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
}
