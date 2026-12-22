import { BattleBeam } from "@/components/Game/Battle/Entities/Beam";
import type { BattleEntityPositioning } from "@/components/Game/Battle/Entities/types";
import { BabidiMachineGamaLaserConstants } from "@/data/characters/babidi";
import type { MachineGamaLaserBeam } from "@/gameRules/battle/characters/babidi/machineGamaLaser";
import { playerAbilityPath } from "@/utils/paths";

import styles from "./styles.module.css";

type Props = BattleEntityPositioning & {
  beam: MachineGamaLaserBeam;
};

/** Laser dos olhos do Machine Gama, da cabeça dele até a borda do mapa. */
export function MachineGamaLaser({ beam, battleScaleX, battleScaleY }: Props) {
  const { BEAM_HEIGHT, TRANSITION_MS } = BabidiMachineGamaLaserConstants;

  return (
    <BattleBeam
      battleScaleX={battleScaleX}
      battleScaleY={battleScaleY}
      phase={beam.phase}
      direction={beam.facing}
      left={Math.min(beam.fromX, beam.toX) * battleScaleX}
      top={(beam.y - BEAM_HEIGHT / 2) * battleScaleY}
      width={Math.abs(beam.toX - beam.fromX) * battleScaleX}
      height={BEAM_HEIGHT * battleScaleY}
      zIndex={16}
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
          beam.facing === "left" ? styles.facingLeft : undefined,
        ]
          .filter(Boolean)
          .join(" ")}
      />
    </BattleBeam>
  );
}
