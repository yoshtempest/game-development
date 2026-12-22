import { useEffect, useState } from "react";

import styles from "./styles.module.css";

type Props = {
  /** Arma na mão; cada arma nova dispara os raios. */
  weapon: string | undefined;
};

const LIGHTNING_MS = 600;

/** Raios em volta do corpo, no espaço de 100x100 da caixa do personagem. */
const BOLTS = [
  "M18 4 L28 22 L20 28 L34 52 L24 56 L30 92",
  "M82 2 L70 26 L80 32 L66 54 L78 60 L70 96",
  "M4 38 L20 44 L14 54 L36 62",
  "M97 40 L80 48 L88 58 L64 68",
  "M50 -8 L42 10 L54 14 L46 30",
] as const;

/**
 * Raios azuis em volta do Yvel enquanto ele troca de arma (issue #413).
 *
 * Observa a arma, e não o botão: assim cobre a troca, a cópia e a escolha no
 * arsenal do domínio. Ficar sem arma (arremesso) não é troca.
 */
export function WeaponSwitchLightning({ weapon }: Props) {
  const [prevWeapon, setPrevWeapon] = useState(weapon);
  const [burst, setBurst] = useState(0);
  const [visible, setVisible] = useState(false);

  if (weapon !== prevWeapon) {
    setPrevWeapon(weapon);
    if (weapon !== undefined) {
      setBurst(burst + 1);
      setVisible(true);
    }
  }

  useEffect(() => {
    if (burst === 0) return;
    const id = setTimeout(() => setVisible(false), LIGHTNING_MS);
    return () => clearTimeout(id);
  }, [burst]);

  if (!visible) return null;

  return (
    <svg
      key={burst}
      className={styles.lightning}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden
    >
      {BOLTS.map((bolt, index) => (
        <path
          key={bolt}
          d={bolt}
          className={styles.bolt}
          style={{ animationDelay: `${index * 45}ms` }}
        />
      ))}
    </svg>
  );
}
