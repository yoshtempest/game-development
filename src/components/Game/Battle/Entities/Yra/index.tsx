import type { CSSProperties } from "react";

import { YraConstants as C } from "@/data/characters/yra/seals";
import {
  getBeamReveal,
  type YraEffect,
} from "@/gameRules/battle/characters/yra/sealEffects";
import type { YraVisual } from "@/hooks/battle/player/characters/yra/types";
import { BabidiPortalConstants } from "@/legacy/babidiPortals/constants";
import { yraSkillPath } from "@/utils/paths/characters/yra/yraSkillPath";

import styles from "./styles.module.css";

type Props = {
  visual: YraVisual;
  battleScaleX: number;
  battleScaleY: number;
};

type EffectProps = Omit<Props, "visual"> & { effect: YraEffect };

function SealEffect({ effect, battleScaleX, battleScaleY }: EffectProps) {
  switch (effect.kind) {
    case "blade": {
      const diagonal = effect.angle >= C.BLADE_DIAGONAL_FROM_DEG;
      const tilt = effect.angle - (diagonal ? C.BLADE_DIAGONAL_ART_DEG : 0);
      return (
        <img
          className={styles.effect}
          src={yraSkillPath(diagonal ? "diagonalBlade" : "blade")}
          alt=""
          style={{
            left: effect.x * battleScaleX,
            top: effect.y * battleScaleY,
            width: C.BLADE_WIDTH_PX * battleScaleX,
            transform: `translate(-50%, -50%) scaleX(${effect.dir}) rotate(${-tilt}deg)`,
          }}
        />
      );
    }
    case "beam": {
      const { x, y, dir, length, ageMs } = effect;
      const hidden = `${(1 - getBeamReveal(ageMs)) * 100}%`;
      const style: CSSProperties = {
        left: (dir === 1 ? x : x - length) * battleScaleX,
        top: y * battleScaleY,
        width: length * battleScaleX,
        height: C.BEAM_HEIGHT_PX * battleScaleY,
        // O jato aparece da mão para a ponta, nunca inteiro de uma vez.
        clipPath:
          dir === 1 ? `inset(0 ${hidden} 0 0)` : `inset(0 0 0 ${hidden})`,
      };
      return (
        <div className={styles.beam} style={style}>
          <div
            className={styles.water}
            style={{ transform: `scaleX(${dir})` }}
          />
        </div>
      );
    }
    case "cage":
      return (
        <img
          className={styles.effect}
          src={yraSkillPath("cage")}
          alt=""
          style={{
            left: effect.x * battleScaleX,
            top: effect.y * battleScaleY,
            width: C.CAGE_WIDTH_PX * battleScaleX,
            transform: "translate(-50%, -88%)",
          }}
        />
      );
    case "vortex":
      return (
        <img
          className={styles.effect}
          src={yraSkillPath("vortex")}
          alt=""
          style={{
            left: effect.x * battleScaleX,
            top: effect.baseY * battleScaleY,
            width: C.VORTEX_WIDTH_PX * battleScaleX,
            transform: "translate(-50%, -80%)",
          }}
        />
      );
  }
}

/** Portais e magias da Yra na arena. */
export function YraEffects({ visual, battleScaleX, battleScaleY }: Props) {
  return (
    <>
      {visual.portals.map((portal) => (
        <img
          key={portal.id}
          className={styles.portal}
          src={yraSkillPath("portal")}
          alt=""
          style={{
            left: portal.x * battleScaleX,
            top: portal.y * battleScaleY,
            width: BabidiPortalConstants.SPRITE_WIDTH * battleScaleX,
          }}
        />
      ))}
      {visual.effects.map((effect) => (
        <SealEffect
          key={effect.id}
          effect={effect}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      ))}
    </>
  );
}
