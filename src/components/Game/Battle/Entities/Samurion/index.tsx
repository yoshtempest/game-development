import { GutsConstants as C } from "@/data/characters/samurion/guts";
import type { GutsSlash } from "@/gameRules/battle/characters/samurion/gutsSkills";
import { gutsSkillPath } from "@/utils/paths/characters/samurion/gutsSkillPath";

import styles from "./styles.module.css";

type Props = {
  slashes: readonly GutsSlash[];
  battleScaleX: number;
  battleScaleY: number;
};

/** Cortes do airSlash em voo. A arte aponta para a direita. */
export function GutsSlashes({ slashes, battleScaleX, battleScaleY }: Props) {
  return slashes.map(({ id, x, y, dir, fadeLeftMs }) => (
    <img
      key={id}
      className={`${styles.slash} ${fadeLeftMs === null ? "" : styles.fading}`}
      src={gutsSkillPath("airSlash")}
      alt=""
      style={{
        left: x * battleScaleX,
        top: (y - C.SLASH_HEIGHT_PX) * battleScaleY,
        width: C.SLASH_WIDTH_PX * battleScaleX,
        transform: `translate(-50%, -50%) scaleX(${dir})`,
      }}
    />
  ));
}
