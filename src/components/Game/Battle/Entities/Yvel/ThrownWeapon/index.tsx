import { YVEL_WEAPON_ART } from "@/data/characters/yvel/yvelWeaponArt";
import { PLAYER_SPRITE_DIVISOR } from "@/data/grid";
import type { YvelWeapon } from "@/data/characters/yvel/yvelWeapons";

type Props = {
  /** Arma arremessada, caindo do céu ou largada no chão. */
  thrown: { weapon: YvelWeapon; x: number; y: number; spin: number };
  /** Altura do sprite do jogador: a arma voa no tamanho em que era segurada. */
  PLAYER_SIZE: number;
  battleScaleX: number;
  battleScaleY: number;
};

/** Arma do Yvel solta na arena, fora da mão dele. */
export function ThrownWeapon({
  thrown,
  PLAYER_SIZE,
  battleScaleX,
  battleScaleY,
}: Props) {
  const art = YVEL_WEAPON_ART[thrown.weapon];
  const height =
    (art.size * (PLAYER_SIZE / PLAYER_SPRITE_DIVISOR)) /
    Math.max(1, art.aspect);

  return (
    <img
      src={art.src}
      alt=""
      style={{
        position: "absolute",
        left: thrown.x * battleScaleX,
        top: thrown.y * battleScaleY,
        width: height * art.aspect,
        height,
        maxWidth: "none",
        transform: `translate(-50%, -50%) rotate(${thrown.spin}deg)${art.flip ? " scaleX(-1)" : ""}`,
        pointerEvents: "none",
        zIndex: 11,
      }}
    />
  );
}
