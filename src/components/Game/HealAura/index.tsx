import { effectsPath } from "@/utils/paths";

import styles from "./styles.module.css";

type Props = {
  /** Repete enquanto montado (cura contínua, como descansar sentado). */
  loop?: boolean;
};

/**
 * Animação de cura (issue #735), igual para todos os personagens na batalha e
 * na exploração: as duas imagens se alternam subindo do chão. Precisa de um
 * pai posicionado do tamanho do personagem.
 *
 * A Conversão de Energia do Natsuki tem efeito próprio (`HealEffect`).
 */
export function HealAura({ loop = false }: Props) {
  return (
    <span
      className={`${styles.aura} ${loop ? styles.loop : ""}`}
      aria-hidden
    >
      <img
        className={styles.first}
        src={effectsPath("status/heal/one.webp")}
        alt=""
        draggable={false}
      />
      <img
        className={styles.second}
        src={effectsPath("status/heal/two.webp")}
        alt=""
        draggable={false}
      />
    </span>
  );
}
