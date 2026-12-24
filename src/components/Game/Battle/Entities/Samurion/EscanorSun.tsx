import { createPortal } from "react-dom";

import { EscanorDomainConstants as C } from "@/data/characters/samurion/escanor";
import type { EscanorSun as Sun } from "@/gameRules/battle/characters/samurion/escanorDomain";
import { getPlayerDimensions } from "@/components/Game/Entities/Player/Battle/utils/getPlayerDimensions";
import { escanorDomainPath } from "@/utils/paths/characters/samurion/escanorDomainPath";

import styles from "./styles.module.css";

type Props = {
  sun: Sun;
  PLAYER_SIZE: number;
  battleScaleX: number;
  battleScaleY: number;
};

function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * (t * 0.5);
}

/**
 * Sol do domínio do modo Escanor: nasce apoiado sobre a cabeça do Samuel e voa
 * até o corpo do alvo. No impacto dá lugar ao clarão, que vai para o `body`
 * porque a arena tem câmera (`transform`), e nela `fixed` não cobre a tela.
 */
export function EscanorSun({
  sun,
  PLAYER_SIZE,
  battleScaleX,
  battleScaleY,
}: Props) {
  if (sun.exploded) {
    return createPortal(<div className={`screenFlash ${styles.flash}`} />, document.body);
  }

  const playerHeight = getPlayerDimensions(PLAYER_SIZE).height;
  const size = playerHeight * C.SUN_PLAYER_RATIO;
  const startY = sun.y * battleScaleY - playerHeight - size / 2;
  const endY = sun.targetY * battleScaleY - playerHeight / 2;

  return (
    <img
      className={styles.sun}
      src={escanorDomainPath("sun")}
      alt=""
      style={{
        left: lerp(sun.x, sun.targetX, sun.flight) * battleScaleX,
        top: lerp(startY, endY, sun.flight),
        height: size,
        transform: `translate(-50%, -50%) scale(${sun.grow})`,
      }}
    />
  );
}
