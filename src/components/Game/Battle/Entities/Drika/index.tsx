import type { DrikaVisuals } from "@/hooks/battle/player/characters/drika/useDrikaAbilities";
import { playerPath } from "@/utils/paths";
import styles from "./styles.module.css";

type Props = {
  visuals: DrikaVisuals | null | undefined;
  battleScaleX: number;
  battleScaleY: number;
};

const SCYTHE_FRAMES = ["one", "two", "three", "four", "five"] as const;

const BLOOD_SRC = playerPath("/drika/inFight/withKnife/habilities/blood.webp");
const DIVINE_BULLET_SRC = playerPath(
  "/drika/inFight/withPistol/habilities/divineStrike/divineBullet.webp",
);
const LIGHT_SWORD_SRC = playerPath(
  "/drika/inFight/withAngelBlades/habilities/swordsPrision/lightSwords.webp",
);

/** Efeitos visuais das habilidades da Drika (ThrowScythe, poças de sangue, Bala Divina e Prisão de Espadas). */
export function DrikaEffects({ visuals, battleScaleX, battleScaleY }: Props) {
  if (!visuals) return null;

  const { spinScythe, bloodPools, divineBullet, swordsPrison } = visuals;

  return (
    <>
      {bloodPools.map((pool) => (
        <img
          key={pool.id}
          src={BLOOD_SRC}
          alt=""
          className={styles.bloodPool}
          style={{
            left: pool.x * battleScaleX,
            top: pool.y * battleScaleY,
            width: 58 * battleScaleX,
            height: 28 * battleScaleY,
          }}
        />
      ))}

      {spinScythe && (
        <img
          src={playerPath(
            `/drika/inFight/withScythe/habilities/throwScythe/${SCYTHE_FRAMES[spinScythe.frame] ?? "one"}.webp`,
          )}
          alt=""
          className={styles.spinScythe}
          style={{
            left: spinScythe.x * battleScaleX,
            top: spinScythe.y * battleScaleY,
            width: 110 * battleScaleX,
            height: 110 * battleScaleY,
            transform: `translate(-50%, -50%) scaleX(${spinScythe.direction === "left" ? -1 : 1})`,
          }}
        />
      )}

      {divineBullet && (
        <img
          src={DIVINE_BULLET_SRC}
          alt=""
          className={styles.divineBullet}
          style={{
            left: divineBullet.x * battleScaleX,
            top: divineBullet.y * battleScaleY,
            width: 96 * battleScaleX,
            height: 44 * battleScaleY,
            transform: `translate(-50%, -50%) scaleX(${divineBullet.direction === "left" ? -1 : 1})`,
          }}
        />
      )}

      {swordsPrison && (
        <div
          className={styles.swordsPrison}
          style={{
            left: swordsPrison.x * battleScaleX,
            top: swordsPrison.y * battleScaleY,
            width: 130 * battleScaleX,
            height: 130 * battleScaleY,
          }}
        >
          {[-28, 0, 28].map((offset, idx) => (
            <img
              key={idx}
              src={LIGHT_SWORD_SRC}
              alt=""
              className={styles.lightSword}
              style={{
                left: `${50 + offset}%`,
                top: idx === 1 ? "0%" : "14%",
                width: 44 * battleScaleX,
                height: 110 * battleScaleY,
                transform: `translate(-50%, 0) rotate(${offset * 0.45}deg)`,
              }}
            />
          ))}
        </div>
      )}
    </>
  );
}
