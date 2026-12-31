import type { BattleEntityPositioning } from "@/components/Game/Battle/Entities/types";
import { playerPath } from "@/utils/paths";
import type { EmatronForms } from "@/gameRules/battle/characters/ematron/forms";

import styles from "./styles.module.css";

type Props = BattleEntityPositioning & {
  forms: EmatronForms;
  x: number;
  y: number;
  PLAYER_SIZE: number;
};

const FRAMES = ["one", "two", "three"].map((frame) =>
  playerPath(`/ematron/inFight/ssjAura/${frame}.webp`),
);

/** Aura dourada do Super Saiyajin e vermelha do Kaioken, atrás do Ematron. */
export function EmatronFormAura({
  forms,
  x,
  y,
  PLAYER_SIZE,
  battleScaleX,
  battleScaleY,
}: Props) {
  const tones = [
    forms.kaioken && styles.kaioken,
    forms.ssj && (forms.ssjStage === 5 ? styles.ultraInstinct : styles.ssj),
  ].filter((tone) => typeof tone === "string");

  return (
    <div
      className={`battleMover ${styles.aura}`}
      style={{
        width: PLAYER_SIZE,
        height: PLAYER_SIZE * 1.35,
        transform: `translate(${x * battleScaleX}px, ${y * battleScaleY}px) translate(-50%, -96%)`,
      }}
    >
      {tones.map((tone) => (
        <div key={tone} className={`${styles.layer} ${tone}`}>
          {FRAMES.map((src) => (
            <img key={src} src={src} alt="" className={styles.frame} />
          ))}
        </div>
      ))}
    </div>
  );
}
