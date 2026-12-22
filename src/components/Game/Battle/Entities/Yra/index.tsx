import type { CSSProperties } from "react";

import { getPlayerDimensions } from "@/components/Game/Entities/Player/Battle/utils/getPlayerDimensions";
import { YraConstants as C } from "@/data/characters/yra/seals";
import {
  getBeamReveal,
  type YraEffect,
} from "@/gameRules/battle/characters/yra/sealEffects";
import type { YraVisual } from "@/hooks/battle/player/characters/yra/types";
import { BabidiPortalConstants } from "@/legacy/babidiPortals/constants";
import {
  yraClonePath,
  yraSkillPath,
} from "@/utils/paths/characters/yra/yraSkillPath";

import styles from "./styles.module.css";

type Props = {
  visual: YraVisual;
  PLAYER_SIZE: number;
  battleScaleX: number;
  battleScaleY: number;
};

type EffectProps = Omit<Props, "visual"> & { effect: YraEffect };

function SealEffect({
  effect,
  PLAYER_SIZE,
  battleScaleX,
  battleScaleY,
}: EffectProps) {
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
    case "clone": {
      const { height } = getPlayerDimensions(PLAYER_SIZE);
      const leaving = effect.ageMs >= C.CLONE_MS - C.CLONE_SMOKE_MS;
      const smokeStyle = { animationDuration: `${C.CLONE_SMOKE_MS}ms` };
      return (
        <div
          className={styles.clone}
          style={{
            left: effect.x * battleScaleX,
            top: effect.y * battleScaleY,
            width: height,
            height,
          }}
        >
          <img
            className={styles.cloneSprite}
            src={yraClonePath(effect.pose)}
            alt=""
            style={{
              transform: `scaleX(${effect.dir})`,
              // Some dentro da fumaça de saída.
              opacity: leaving ? 0 : 1,
              transitionDuration: `${C.CLONE_SMOKE_MS}ms`,
            }}
          />
          <div
            // Elemento novo na saída: a animação da fumaça recomeça do zero.
            key={leaving ? "leaving" : "arriving"}
            className={styles.smoke}
            style={smokeStyle}
          />
        </div>
      );
    }
  }
}

/** Portais e magias da Yra na arena. */
export function YraEffects({
  visual,
  PLAYER_SIZE,
  battleScaleX,
  battleScaleY,
}: Props) {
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
          PLAYER_SIZE={PLAYER_SIZE}
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
        />
      ))}
    </>
  );
}
