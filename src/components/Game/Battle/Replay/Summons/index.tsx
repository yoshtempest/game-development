import {
  getBossSizeMultiplier,
  getNpcSpriteYOffset,
  getSpritePath,
} from "@/utils/npc/getSpritePath";
import { useNpcSpriteFallback } from "@/hooks/battle/recording/useNpcSpriteFallback";
import type { ReplayData } from "@/utils/types/replay";
import styles from "@/components/Game/Battle/Replay/styles.module.css";

type Summon = ReplayData["frames"][number]["sm"][number];

type Props = {
  summons: Summon[];
  tileSize: number;
};

function ReplaySummon({
  summon,
  tileSize,
}: {
  summon: Summon;
  tileSize: number;
}) {
  const size = tileSize * getBossSizeMultiplier(summon.t);
  const yOffset = getNpcSpriteYOffset(summon.t);
  const { src, onError } = useNpcSpriteFallback(
    getSpritePath(summon.t, summon.st, 1),
  );
  return (
    <img
      decoding="async"
      src={src}
      onError={onError}
      className={styles.sprite}
      style={{
        width: size,
        height: size,
        objectFit: "contain",
        objectPosition: "bottom center",
        left: summon.x,
        top: summon.y,
        transform: `translate(-50%, calc(-100% + ${yOffset * 100}%)) scaleX(${
          summon.dir === "right" ? -1 : 1
        })`,
        zIndex: 6,
      }}
    />
  );
}

export function ReplaySummons({ summons, tileSize }: Props) {
  return (
    <>
      {summons.map((summon) => (
        <ReplaySummon key={summon.id} summon={summon} tileSize={tileSize} />
      ))}
    </>
  );
}
