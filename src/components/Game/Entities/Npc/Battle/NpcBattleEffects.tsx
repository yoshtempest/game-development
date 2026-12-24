import { npcPathProjectile } from "@/utils/paths";
import {
  MARSHADOW_CUT_IN_ENEMIE_SRC,
  BLOOD_ICON_SRC,
} from "@/data/characters/marshadow/marshadowCutIn";
import type { Props } from "./types";

type ShadowProps = {
  x: number;
  TILE_SIZE: number;
  sizeMultiplier: number;
  scaleX: number;
  scaleY: number;
  flipX: number;
  shadow: {
    opacity: number;
    offsetX: number;
    offsetY: number;
    scaleX: number;
    scaleY: number;
    skewX: number;
  };
  resolvedSrc: string;
};

/** Sombra espelhada do NPC, alinhada ao pé do sprite. */
export function NpcShadowSprite({
  x,
  TILE_SIZE,
  sizeMultiplier,
  scaleX,
  scaleY,
  flipX,
  shadow,
  resolvedSrc,
}: ShadowProps) {
  const groundY = 550;
  return (
    <div
      aria-hidden
      className="battleMover"
      style={{
        position: "absolute",
        width: TILE_SIZE * sizeMultiplier,
        height: TILE_SIZE * sizeMultiplier,
        left: 0,
        top: 0,
        transform: `translate(${x * scaleX}px, ${groundY * scaleY}px) translate(-50%, -100%)`,
        zIndex: 8,
        pointerEvents: "none",
      }}
    >
      <img
        loading="lazy"
        decoding="async"
        src={resolvedSrc}
        style={{
          // Mesma caixa do sprite: a sombra acompanha a proporção da arte.
          width: "100%",
          height: "100%",
          objectFit: "contain",
          objectPosition: "bottom center",
          position: "absolute",
          inset: 0,
          filter: "brightness(0)",
          opacity: shadow.opacity,
          transform: `scaleX(${flipX}) translate(${shadow.offsetX}px, ${shadow.offsetY}px) scaleX(${shadow.scaleX}) scaleY(${shadow.scaleY}) skewX(${shadow.skewX}deg)`,
          transformOrigin: "bottom center",
        }}
      />
    </div>
  );
}

/** Piercings presos ao corpo do NPC. */
export function NpcPiercings({
  piercings,
  TILE_SIZE,
}: {
  piercings: NonNullable<Props["piercings"]>;
  TILE_SIZE: number;
}) {
  return (
    <>
      {piercings.map((p) => (
        <img
          loading="lazy"
          decoding="async"
          key={p.id}
          src={npcPathProjectile("/piercing.webp")}
          style={{
            position: "absolute",
            width: TILE_SIZE * 0.4,
            height: TILE_SIZE * 0.4,
            left: "50%",
            top: "50%",
            transform: `translate(${p.x}px, ${p.y}px)`,
            pointerEvents: "none",
          }}
        />
      ))}
    </>
  );
}

/** Cut-in do Marshadow sobre o NPC. */
export function NpcCutInEffect({
  cutIn,
  TILE_SIZE,
  sizeMultiplier,
}: {
  cutIn: NonNullable<Props["cutInEnemie"]>;
  TILE_SIZE: number;
  sizeMultiplier: number;
}) {
  return (
    <img
      loading="lazy"
      decoding="async"
      key={cutIn.key}
      src={MARSHADOW_CUT_IN_ENEMIE_SRC}
      style={{
        position: "absolute",
        width: TILE_SIZE * sizeMultiplier * 0.5,
        left: "50%",
        top: TILE_SIZE * 0.35,
        transform: `translate(-50%, -50%) rotate(${cutIn.rotation}deg)`,
        pointerEvents: "none",
        zIndex: 3,
      }}
    />
  );
}

/** Ícone de sangramento acima do NPC. */
export function NpcBloodIcon({ TILE_SIZE }: { TILE_SIZE: number }) {
  return (
    <img
      loading="lazy"
      decoding="async"
      src={BLOOD_ICON_SRC}
      style={{
        position: "absolute",
        width: TILE_SIZE * 0.1,
        height: TILE_SIZE * 0.1,
        left: "50%",
        top: -TILE_SIZE * 0.45,
        transform: "translateX(-50%)",
        pointerEvents: "none",
        zIndex: 3,
      }}
    />
  );
}
