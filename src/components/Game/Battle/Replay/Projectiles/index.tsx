import { REPLAY_PROJECTILE_SPRITES } from "@/data/battle/replayProjectileSprites";
import styles from "@/components/Game/Battle/Replay/styles.module.css";
import type { ReplayProjectile } from "@/utils/types/replay";

type Props = {
  /** Ausente em replays gravados antes de os projéteis entrarem no frame. */
  projectiles: ReplayProjectile[] | undefined;
};

/**
 * A largura foi gravada em pixels de tela e a camada do replay usa as unidades
 * lógicas da arena (1000 de largura, contra os 1280 da tela de referência).
 */
const SCREEN_TO_LOGICAL = 1000 / 1280;

const ANCHORS: Record<NonNullable<ReplayProjectile["a"]>, string> = {
  center: "translate(-50%, -50%)",
  middleLeft: "translateY(-50%)",
  sphere: "translate(-30%, -160%)",
  above: "translate(-50%, -200%)",
};

function getTransform({ a, r, f }: ReplayProjectile): string | undefined {
  const parts = [
    a && ANCHORS[a],
    r && `rotate(${r}deg)`,
    f && (f === "h" ? "scaleX(-1)" : "scaleY(-1)"),
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : undefined;
}

/** Projéteis do frame do replay, com os mesmos sprites da batalha. */
export function ReplayProjectiles({ projectiles = [] }: Props) {
  return (
    <>
      {projectiles.map((projectile, index) => (
        <img
          key={index}
          decoding="async"
          src={REPLAY_PROJECTILE_SPRITES[projectile.s]}
          alt=""
          className={styles.sprite}
          style={{
            left: projectile.x,
            top: projectile.y,
            width: projectile.w * SCREEN_TO_LOGICAL,
            maxWidth: "none",
            transform: getTransform(projectile),
            zIndex: 9,
          }}
        />
      ))}
    </>
  );
}
