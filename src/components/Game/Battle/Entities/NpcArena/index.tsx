import type { CSSProperties } from "react";

import { BattleBeam } from "@/components/Game/Battle/Entities/Beam";
import type { BattleEntityPositioning } from "@/components/Game/Battle/Entities/types";
import { mapAssetPath, npcPath } from "@/utils/paths";
import type {
  NpcArena as NpcArenaState,
  NpcArenaKind,
} from "@/utils/types/npc/arena";

import styles from "./styles.module.css";

type Props = BattleEntityPositioning & {
  arena: NpcArenaState | undefined;
};

/** Quem tem corpo usa imagem de NPC (sem arte, vira o boneco padrão). */
const SPRITES: Partial<Record<NpcArenaKind, string>> = {
  toxicCritter: npcPath("/toxicCritter/default.webp"),
  toxicMorty: npcPath("/toxicMorty/default.webp"),
  floatingStone: mapAssetPath("rock.webp"),
  heavyRock: mapAssetPath("rock.webp"),
};

/** O que é só forma e luz é desenhado em CSS. */
const SHAPES: Partial<Record<NpcArenaKind, string | undefined>> = {
  toxicTower: styles.tower,
  toxicNet: styles.net,
  toxicBlast: `${styles.blast} screenFlash`,
  spring: styles.spring,
  meteorBall: styles.meteor,
  meteorWarning: styles.warning,
  meteorBlast: styles.impact,
  genkiDama: styles.genki,
  genkiBlast: styles.genkiBlast,
};

/** Como a imagem se comporta. Ausente = parada, de pé no chão. */
const BODY_CLASS: Partial<Record<NpcArenaKind, string | undefined>> = {
  toxicMorty: styles.scared,
  floatingStone: styles.stone,
  heavyRock: styles.rock,
};

const COVERS_ARENA: ReadonlySet<NpcArenaKind> = new Set([
  "toxicNet",
  "toxicBlast",
]);

const BEAM_TONES: Record<NonNullable<NpcArenaState["beam"]>["tone"], string | undefined> = {
  toxic: styles.toxicBeam,
  kamehameha: styles.kamehamehaBeam,
};

/** Tudo que os golpes do NPC puseram na arena (`npc.ai.arena`). */
export function NpcArena({ arena, battleScaleX, battleScaleY }: Props) {
  if (!arena) return null;
  const { beam, objects } = arena;

  return (
    <>
      {objects.map(({ id, kind, x, y, width, height, direction, hits }) => {
        if (COVERS_ARENA.has(kind)) {
          // Cobre o mapa inteiro a partir de (x, y): a ponta da torre.
          const origin = {
            "--origin": `${x * battleScaleX}px ${y * battleScaleY}px`,
          } as CSSProperties;
          return <div key={id} className={SHAPES[kind]} style={origin} />;
        }
        const style: CSSProperties = {
          width: width * battleScaleX,
          height: height * battleScaleY,
          transform: `translate(${x * battleScaleX}px, ${y * battleScaleY}px) translate(-50%, -100%)`,
        };
        const sprite = SPRITES[kind];
        return (
          <div key={id} className={`battleMover ${styles.object}`} style={style}>
            {sprite ? (
              <img
                src={sprite}
                alt=""
                className={BODY_CLASS[kind] ?? styles.body}
                data-hits={hits}
                // A arte de NPC olha para a esquerda.
                style={{ scale: direction === "right" ? "-1 1" : undefined }}
              />
            ) : (
              <div className={SHAPES[kind]} />
            )}
            {kind === "toxicMorty" && (
              <span
                className={styles.gun}
                style={{ scale: direction === "right" ? "-1 1" : undefined }}
              />
            )}
          </div>
        );
      })}

      {beam && (
        <BattleBeam
          battleScaleX={battleScaleX}
          battleScaleY={battleScaleY}
          phase={beam.phase}
          direction={beam.toX >= beam.fromX ? "right" : "left"}
          left={Math.min(beam.fromX, beam.toX) * battleScaleX}
          top={(beam.y - beam.height / 2) * battleScaleY}
          width={Math.abs(beam.toX - beam.fromX) * battleScaleX}
          height={beam.height * battleScaleY}
          zIndex={10}
          animationDuration={300}
        >
          <div className={BEAM_TONES[beam.tone]} />
        </BattleBeam>
      )}
    </>
  );
}
