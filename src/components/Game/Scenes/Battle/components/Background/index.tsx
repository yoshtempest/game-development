import type { Props } from "./types";
import styles from "./styles.module.css";

/**
 * Fundo da arena. Pan, zoom e tremor saem por `transform`, que a GPU compõe:
 * mover `background-position` repintava a tela inteira a cada quadro.
 *
 * O deslocamento é o mesmo do `background-position: P%`: P% do contêiner menos
 * P% da imagem. Cada `%` de `transform` é relativo ao próprio elemento, daí a
 * camada de fora (do tamanho do contêiner) e a imagem de dentro.
 */
export function BattleBackground({
  effectiveBackground,
  zoom,
  adjustedBgX,
  adjustedBgY,
  shake,
  tvFlash,
  monochrome,
}: Props) {
  return (
    <div className="BackgroundLayer">
      {effectiveBackground && (
        <div
          className={`battleMover ${styles.pan}`}
          style={{
            transform: `translate(${adjustedBgX}%, ${adjustedBgY}%) translate(${shake.x}px, ${shake.y}px)`,
          }}
        >
          <img
            src={effectiveBackground}
            alt=""
            draggable={false}
            className={`battleMover ${styles.image} ${monochrome ? styles.monochrome : ""}`}
            style={{
              transform: `translate(${-adjustedBgX * zoom}%, ${-adjustedBgY * zoom}%) scale(${zoom})`,
            }}
          />
        </div>
      )}
      {tvFlash && <div className="tvFlash screenFlash" />}
    </div>
  );
}
