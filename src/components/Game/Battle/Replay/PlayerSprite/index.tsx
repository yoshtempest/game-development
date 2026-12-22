import { BattleSprite } from "@/components/Game/Entities/Player/Battle/BattleSprite";
import { useBattleSprite } from "@/components/Game/Entities/Player/Battle/hooks/useBattleSprite";
import { getPlayerTransform } from "@/components/Game/Entities/Player/Battle/utils/getPlayerTransform";
import styles from "@/components/Game/Battle/Replay/styles.module.css";
import { PLAYER_SPRITE_DIVISOR } from "@/data/grid";
import { getPlayerSpriteScale } from "@/data/sprites/playerSpriteScale";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";
import type { ReplayFrame } from "@/utils/types/replay";

type Props = {
  frame: ReplayFrame;
  playerSize: number;
};

/**
 * Player do replay com o mesmo tratamento de imagem da batalha: mesma
 * proporção, escala por sprite, frames de idle e fallback de arte ausente.
 */
export function ReplayPlayerSprite({ frame, playerSize }: Props) {
  const { src, handleSpriteError } = useBattleSprite({
    character: frame.pchar,
    state: frame.ps,
    teleportSprite: false,
    preAtomic: false,
  });

  const playerSrc = resolveBattleSprite(
    frame.pchar,
    resolveSpriteState(frame.ps, frame.pchar),
  );
  const isCrouching = ALL_PREDICATES.isCrouched(frame.ps);
  const size =
    (playerSize / PLAYER_SPRITE_DIVISOR) * getPlayerSpriteScale(src);

  return (
    <div
      className={styles.sprite}
      style={{
        width: size,
        height: size,
        left: frame.px,
        top: frame.py,
        transform: "translate(-50%, -100%)",
        zIndex: 8,
      }}
    >
      <BattleSprite
        src={src}
        transform={getPlayerTransform({
          direction: frame.pd,
          rotationDeg: 0,
          showFlipped: false,
          isCrouching,
          isFallen: frame.ps === "fallen",
        })}
        transformOrigin={isCrouching ? "bottom center" : undefined}
        onError={handleSpriteError}
        isIdle={frame.ps === "idle"}
      />
    </div>
  );
}
