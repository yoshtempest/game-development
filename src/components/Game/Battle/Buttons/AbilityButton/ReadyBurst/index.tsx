import type { CSSProperties } from "react";

import styles from "./styles.module.css";

/** Quantidade de faíscas ao redor do botão no retorno da habilidade. */
const SPARKLE_COUNT = 10;

/**
 * Flash de "habilidade pronta": brilho na borda + faíscas radiais por 300 ms.
 * Renderizado só durante a janela de `READY_FLASH_MS`, então as animações CSS
 * rodam uma vez e o nó sai do DOM — sem timer por faísca.
 */
export function ReadyBurst() {
  return (
    <>
      <span className={styles.readyGlow} aria-hidden="true" />
      {Array.from({ length: SPARKLE_COUNT }, (_, index) => (
        <span
          key={index}
          className={styles.sparkle}
          aria-hidden="true"
          style={
            {
              "--sparkle-angle": `${(360 / SPARKLE_COUNT) * index}deg`,
            } as CSSProperties
          }
        />
      ))}
    </>
  );
}
