import { YVEL_WEAPON_ART } from "@/data/characters/yvel/yvelWeaponArt";
import { PLAYER_SPRITE_DIVISOR } from "@/data/grid";
import type { YvelThrownWeapon } from "@/hooks/battle/player/characters/yvel/throwWeapon/types";

type Props = {
  thrown: YvelThrownWeapon;
  /** Altura do sprite do jogador: a arma voa no tamanho em que era segurada. */
  PLAYER_SIZE: number;
  battleScaleX: number;
  battleScaleY: number;
};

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
