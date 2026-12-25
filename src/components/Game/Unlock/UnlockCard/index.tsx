import { useEffect, useState } from "react";

import { useGameControlsLayer } from "@/hooks/game/useGameControlsLayer";
import { useLatestRef } from "@/hooks/useLatestRef";

import styles from "./styles.module.css";

/**
 * Tempo da animação de virada (ms). Antes disso o "Continuar" fica bloqueado
 * para o jogador não pular a revelação apertando confirmar por reflexo — o
 * mesmo botão que acabou de fechar o diálogo/batalha que gerou o desbloqueio.
 */
const REVEAL_MS = 1400;

/** Respeita `prefers-reduced-motion`: sem animação, nada a esperar. */
function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

type Props = {
  headline: string;
  name: string;
  /**
   * Artes na ordem de tentativa. A primeira é o `unlockment.webp`, um banner
   * 16:9 que já traz o nome; as outras são sprites que sempre existem, para a
   * carta nunca abrir vazia.
   */
  art: readonly string[];
  /** Carta virada: hora do som. */
  onReveal: () => void;
  onDismiss: () => void;
};

/**
 * Carta de desbloqueio, a mesma para personagem e pet: vira com flash, no estilo
 * de invocação de Yu-Gi-Oh. Quem usa monta com `key` do desbloqueado, então cada desbloqueio da fila recomeça a animação e o fallback da arte do
 * zero, sem `setState` de reset em effect.
 */
export function UnlockCard({
  headline,
  name,
  art,
  onReveal,
  onDismiss,
}: Props) {
  const [artIndex, setArtIndex] = useState(0);
  const [revealed, setRevealed] = useState(prefersReducedMotion);
  const onRevealRef = useLatestRef(onReveal);
  const revealedRef = useLatestRef(revealed);
  const onDismissRef = useLatestRef(onDismiss);

  useEffect(() => {
    if (revealed) return;
    const id = window.setTimeout(() => setRevealed(true), REVEAL_MS);
    return () => window.clearTimeout(id);
  }, [revealed]);

  useEffect(() => {
    if (revealed) onRevealRef.current();
  }, [revealed, onRevealRef]);

  useGameControlsLayer(
    {
      onUp: () => true,
      onDown: () => true,
      onLeft: () => true,
      onRight: () => true,
      onCancel: () => true,
      onConfirm: () => {
        if (revealedRef.current) onDismissRef.current();
        return true;
      },
      onUpRelease: () => {},
      onDownRelease: () => {},
      onLeftRelease: () => {},
      onRightRelease: () => {},
      onCancelRelease: () => {},
      onConfirmRelease: () => {},
      blockGlobalOpen: true,
    },
    [],
  );

  const src = art[artIndex];

  return (
    <div className={`overlay ${styles.overlay}`}>
      <div className={styles.flash} aria-hidden="true" />
      <div
        className={styles.stage}
        role="dialog"
        aria-modal="true"
        aria-labelledby="unlock-title"
      >
        <p id="unlock-title" className={styles.headline}>
          {headline}
        </p>

        <div className={styles.cardScene}>
          <div className={styles.card}>
            <div className={`${styles.face} ${styles.back}`} />
            <div className={`${styles.face} ${styles.front}`}>
              {artIndex > 0 && <span className={styles.cardName}>{name}</span>}
              <div className={styles.artFrame}>
                {src && (
                  <img
                    decoding="async"
                    className={`${styles.art} ${artIndex > 0 ? styles.sprite : ""}`}
                    src={src}
                    alt={name}
                    onError={() => setArtIndex((i) => i + 1)}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          className={styles.button}
          onClick={onDismiss}
          disabled={!revealed}
        >
          Continuar
        </button>
      </div>
    </div>
  );
}
