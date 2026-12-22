import type { ReactNode } from "react";
import { motion } from "motion/react";

type Props = {
  /** Parado: respira. Em qualquer outro estado volta à pose neutra. */
  idle: boolean;
  children: ReactNode;
};

/**
 * Respiração do NPC em batalha, com os mesmos valores do `BattleSprite` do
 * player (issue #515). Fica num wrapper porque o `<img>` já usa `transform`
 * para espelhar a direção e `animation` para a piscada de dano.
 */
export function NpcMotion({ idle, children }: Props) {
  return (
    <motion.div
      animate={
        idle
          ? {
              y: [0, -1.5, 0],
              rotate: [0, 0.25, 0, -0.25, 0],
              scaleY: [1, 1.012, 1],
            }
          : { y: 0, rotate: 0, scaleY: 1 }
      }
      transition={
        idle
          ? { duration: 1, repeat: Infinity, ease: "easeInOut" }
          : { duration: 0.2, ease: "easeOut" }
      }
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "center bottom",
      }}
    >
      {children}
    </motion.div>
  );
}
