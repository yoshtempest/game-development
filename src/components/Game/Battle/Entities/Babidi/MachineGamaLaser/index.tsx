import { BattleBeam } from "@/components/Game/Battle/Entities/Beam";
import type { BattleEntityPositioning } from "@/components/Game/Battle/Entities/types";
import { BabidiMachineGamaLaserConstants } from "@/data/characters/babidi";
import type { MachineGamaLaserBeam } from "@/gameRules/battle/characters/babidi/machineGamaLaser";
import { playerAbilityPath } from "@/utils/paths";

import styles from "./styles.module.css";

type Props = BattleEntityPositioning & {
  beam: MachineGamaLaserBeam;
};

/**
 * Laser dos olhos do Machine Gama. O `BattleBeam` anima com `transform`, então
 * a inclinação fica num wrapper de tamanho zero com o eixo nos olhos.
 */
export function MachineGamaLaser({ beam, battleScaleX, battleScaleY }: Props) {
  const { BEAM_HEIGHT, TRANSITION_MS } = BabidiMachineGamaLaserConstants;

  const deltaX = (beam.toX - beam.fromX) * battleScaleX;
  const deltaY = (beam.toY - beam.fromY) * battleScaleY;
  const length = Math.hypot(deltaX, deltaY);
  const facingLeft = beam.facing === "left";
  const tilt = Math.atan2(deltaY, Math.abs(deltaX)) * (facingLeft ? -1 : 1);

  return (
    <div
      className={styles.pivot}
      style={{
        left: beam.fromX * battleScaleX,
        top: beam.fromY * battleScaleY,
        transform: `rotate(${tilt}rad)`,
      }}
    >
      <BattleBeam
        battleScaleX={battleScaleX}
        battleScaleY={battleScaleY}
        phase={beam.phase}
        direction={beam.facing}
        left={facingLeft ? -length : 0}
        top={(-BEAM_HEIGHT / 2) * battleScaleY}
        width={length}
        height={BEAM_HEIGHT * battleScaleY}
        animationDuration={TRANSITION_MS}
        pulseAxis="y"
      >
        <img
          decoding="async"
          src={playerAbilityPath(
            "babidi",
            "domainExpansion",
            "machineGama/laser.webp",
          )}
          alt=""
          draggable={false}
          className={[
            styles.beam,
            // A arte nasce à esquerda: mirando para lá, o clarão tem de ficar
            // do lado do Machine Gama.
            facingLeft ? styles.facingLeft : undefined,
          ]
            .filter(Boolean)
            .join(" ")}
        />
      </BattleBeam>
    </div>
  );
}
