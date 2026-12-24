import { useEffect, useMemo, useRef, useState } from "react";

import { MutedSoundEffects } from "@/contexts/SoundEffectsContext";
import { BattleSceneChrome } from "../SceneChrome";
import { BattleWorld } from "../World";
import { prepareSceneShot, type SceneShotData } from "./capture";
import styles from "./styles.module.css";

type Props = {
  shot: SceneShotData;
};

/**
 * Redesenha a batalha de um instante com os componentes da própria batalha,
 * num palco do tamanho da tela de jogo reduzido até caber no quadro. Efeito,
 * mapa ou golpe novo aparece aqui sem código próprio.
 *
 * Sem som: os componentes tocariam de novo o que já tocou na luta.
 */
export function BattleSceneShot({ shot }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const backgroundShakeRef = useRef<HTMLDivElement>(null);
  const worldShakeRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const frame = frameRef.current;
    const stage = stageRef.current;
    if (!frame || !stage) return;
    const measure = () =>
      setScale(
        Math.min(
          frame.clientWidth / stage.offsetWidth,
          frame.clientHeight / stage.offsetHeight,
        ),
      );
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const { chrome, world } = useMemo(
    () => prepareSceneShot(shot, Date.now()),
    [shot],
  );

  return (
    <div ref={frameRef} className={styles.frame}>
      <div
        ref={stageRef}
        className={styles.stage}
        style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        <MutedSoundEffects>
          <BattleSceneChrome {...chrome} shakeRef={backgroundShakeRef} />
          <BattleWorld {...world} shakeRef={worldShakeRef} />
        </MutedSoundEffects>
      </div>
    </div>
  );
}
