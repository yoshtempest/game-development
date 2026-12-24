import type { getPlayerDimensions } from "./utils/getPlayerDimensions";
import type { computeEntityShadow } from "@/utils/shadow/entityShadow";
import type { PlayerBattleProps } from "./types";

type Props = {
  x: number;
  groundY: number;
  direction: PlayerBattleProps["direction"];
  src: string;
  dimensions: ReturnType<typeof getPlayerDimensions>;
  scaledDimensions: ReturnType<typeof getPlayerDimensions>;
  shadow: ReturnType<typeof computeEntityShadow>;
};

/** Sombra projetada no chão, desenhada atrás do sprite (zIndex 9). */
export function PlayerShadow({
  x,
  groundY,
  direction,
  src,
  dimensions,
  scaledDimensions,
  shadow,
}: Props) {
  return (
    <div
      aria-hidden
      className="battleMover"
      style={{
        position: "absolute",
        width: scaledDimensions.width,
        height: scaledDimensions.height,
        left: 0,
        top: 0,
        transform: `translate(${x * dimensions.scaleX}px, ${groundY * dimensions.scaleY}px) translate(-50%, -100%)`,
        zIndex: 9,
        pointerEvents: "none",
      }}
    >
      <img
        loading="lazy"
        decoding="async"
        src={src}
        style={{
          width: "80%",
          height: "100%",
          objectFit: "fill",
          filter: "brightness(0)",
          opacity: shadow.opacity - 0.1,
          transform: `
            scaleX(${direction === "left" ? -1 : 1})
            translate(${shadow.offsetX}px, ${shadow.offsetY}px)
            scaleX(${shadow.scaleX})
            scaleY(${shadow.scaleY})
            skewX(${shadow.skewX}deg)
          `,
          transformOrigin: "bottom center",
        }}
      />
    </div>
  );
}
