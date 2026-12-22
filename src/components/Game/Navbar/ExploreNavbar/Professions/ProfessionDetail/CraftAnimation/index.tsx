import type { CSSProperties } from "react";
import { Hammer } from "lucide-react";

import { CRAFT_ANIMATION_MS } from "@/data/professions/craftAnimation";
import styles from "./styles.module.css";

type Props = {
  /** Ícone da ferramenta sendo criada. */
  icon: string;
  label: string;
  /** Cor do ranque da ferramenta (brilho final). */
  color: string;
};

const SPARKS = [-70, -45, -20, 20, 45, 70] as const;

/**
 * Forja da ferramenta (#757): o martelo bate três vezes, soltando faíscas, e a
 * ferramenta aparece no brilho da cor do ranque. Só visual — quem consome os
 * materiais e entrega o item é o `useProfessionDetail`, no fim da animação.
 */
export function CraftAnimation({ icon, label, color }: Props) {
  return (
    <div
      className={styles.overlay}
      role="status"
      style={
        {
          "--craft-duration": `${CRAFT_ANIMATION_MS}ms`,
          "--craft-color": color,
        } as CSSProperties
      }
    >
      <div className={styles.stage}>
        <img className={styles.tool} src={icon} alt="" />
        <Hammer className={styles.hammer} aria-hidden />
        {SPARKS.map((angle) => (
          <span
            key={angle}
            className={styles.spark}
            style={{ "--spark-angle": `${angle}deg` } as CSSProperties}
          />
        ))}
      </div>
      <span className={styles.label}>{label}</span>
    </div>
  );
}
