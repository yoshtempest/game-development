import type { CSSProperties } from "react";

import styles from "./styles.module.css";

/**
 * Camada preta a 50% sobre a arte da habilidade enquanto ela recarrega.
 *
 * A parte coberta é um setor de círculo: começa inteiro e vai sendo revelado
 * no sentido horário (a partir das 12h), completando os 360° exatamente quando
 * o cooldown zera. O ângulo é uma custom property registrada (`@property`) e
 * transiciona em 100 ms, então os ticks de 200 ms do cooldown aparecem como um
 * giro contínuo em vez de saltos.
 */
export function CooldownOverlay({ progress }: { progress: number }) {
  // `progress` é a fração que ainda resta (1 → 0); o ângulo revelado é o
  // complemento (0° → 360°).
  const elapsed = (1 - Math.min(1, Math.max(0, progress))) * 360;

  return (
    <span
      className={styles.cooldownOverlay}
      aria-hidden="true"
      style={{ "--cooldown-elapsed": `${elapsed}deg` } as CSSProperties}
    />
  );
}
