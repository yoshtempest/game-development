import {
  getBossSizeMultiplier,
  getNpcSpriteYOffset,
  getSpritePath,
} from "@/utils/npc/getSpritePath";
import { useNpcSpriteFallback } from "@/hooks/battle/recording/useNpcSpriteFallback";
import type { ReplayData } from "@/utils/types/replay";
import styles from "@/components/Game/Battle/Replay/styles.module.css";

type Props = {
  npcType: ReplayData["npcType"];
  isAlfa: boolean;
  frame: ReplayData["frames"][number];
  tileSize: number;
};

export function ReplayNpcSprite({ npcType, isAlfa, frame, tileSize }: Props) {
  const npcSize =
    tileSize * getBossSizeMultiplier(npcType, frame.npcPhase, isAlfa);
  const yOffset = getNpcSpriteYOffset(npcType);
  const { src, onError } = useNpcSpriteFallback(
    getSpritePath(npcType, frame.ns, frame.npcPhase, isAlfa),
  );

  return (
    <img
      decoding="async"
      src={src}
      onError={onError}
      className={styles.sprite}
      style={{
        width: npcSize,
        height: npcSize,
        // Proporção do WebP preservada dentro da caixa do replay.
        objectFit: "contain",
        objectPosition: "bottom center",
        left: frame.nx,
        top: frame.ny,
        transform: `translate(-50%, calc(-100% + ${yOffset * 100}%)) scaleX(${
          frame.ndir === "right" ? -1 : 1
        })`,
        zIndex: 5,
      }}
    />
  );
}
