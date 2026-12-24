import { playerAbilityPath } from "@/utils/paths";

import styles from "./styles.module.css";

type Props = {
  /** Pausa da batalha (menu aberto): congela o pisca no lugar. */
  paused: boolean;
};

/**
 * Abertura do domínio do SrGuaxinim: o `expansion.webp` pisca sobre o fundo da
 * batalha e se firma até o domínio trocar para os tons de cinza.
 */
export function KartDomainFlash({ paused }: Props) {
  const art = playerAbilityPath(
    "srGuaxinim",
    "domainExpansion",
    "expansion.webp",
  );
  return (
    <div
      role="presentation"
      className={`screenBlink ${styles.flash} ${paused ? styles.paused : ""}`}
      style={{ backgroundImage: `url(${art})` }}
    />
  );
}
