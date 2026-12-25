import { SamuelWeaponSkillConstants as C } from "@/data/characters/samurion/weaponSkills";
import type { SamuelWeaponVisual } from "@/gameRules/battle/characters/samurion/weaponSkills";

import styles from "./weaponSkills.module.css";

type Props = {
  visual: SamuelWeaponVisual;
  battleScaleX: number;
  battleScaleY: number;
};

/**
 * Lança do Punhal Gladius e pedras da Avalanche, em CSS: não há arte delas em
 * `public/` (os caminhos esperados estão em IMAGENS_FALTANDO/personagens/samurion.md).
 */
export function SamuelWeaponEffects({
  visual,
  battleScaleX,
  battleScaleY,
}: Props) {
  return (
    <>
      {visual.lances.map(({ id, x, y, dir, stuckLeftMs }) => (
        <div
          key={`lance-${id}`}
          className={`battleMover ${styles.lance}`}
          style={{
            transform: `translate(${x * battleScaleX}px, ${(y - C.LANCE_HEIGHT_PX) * battleScaleY}px) translate(-50%, -50%) scaleX(${dir}) rotate(${stuckLeftMs === null ? 0 : 8}deg)`,
          }}
        >
          <span className={styles.shaft} />
          <span className={styles.tip} />
        </div>
      ))}
      {visual.rocks.map(({ id, x, y }) => (
        <span
          key={`rock-${id}`}
          className={styles.rock}
          style={{
            left: x * battleScaleX,
            top: y * battleScaleY,
            // Tamanho variado sem sorteio, que mudaria a cada render.
            width: 44 + (id % 4) * 12,
            height: 48 + (id % 3) * 18,
          }}
        />
      ))}
    </>
  );
}
