import { YVEL_WEAPON_ART } from "@/data/characters/yvel/yvelWeaponArt";
import { getYvelWeaponPlacement } from "@/services/yvel/placementOverrides";
import type { WeaponPlacement } from "@/data/characters/yvel/weaponPlacements";
import type { YvelSprite } from "@/data/characters/yvel/yvelSprites";
import type { YvelWeapon } from "@/data/characters/yvel/yvelWeapons";

import styles from "./styles.module.css";

type Props = {
  weapon: YvelWeapon;
  sprite: YvelSprite;
  /** Camada desenhada: atrás ou na frente do corpo. */
  layer: "behind" | "front";
  /** Posições em edição; ausente = as da tabela do jogo. */
  placements?: readonly WeaponPlacement[];
};

/**
 * Arma do Yvel sobre o sprite (issue #658). Precisa de um pai posicionado do
 * tamanho exato da imagem do personagem: as posições são % dela.
 *
 * O giro acontece em torno da empunhadura, então `x`/`y` é sempre a mão, seja
 * qual for a rotação.
 */
export function YvelWeaponLayer({ weapon, sprite, layer, placements }: Props) {
  const art = YVEL_WEAPON_ART[weapon];
  const pieces = placements ?? getYvelWeaponPlacement(weapon, sprite);

  return pieces.map((placement, index) => {
    const piece = art.pieces[index];
    if (!piece || (placement.behind ?? false) !== (layer === "behind")) {
      return null;
    }

    // `size` mede o maior lado; o CSS precisa da altura.
    const height = (art.size * placement.scale * 100) / Math.max(1, art.aspect);

    return (
      <div
        key={index}
        className={styles.weapon}
        style={{
          left: `${placement.x}%`,
          top: `${placement.y}%`,
          height: `${height}%`,
          aspectRatio: art.aspect,
          clipPath: piece.clip,
          transformOrigin: `${piece.grip.x}% ${piece.grip.y}%`,
          transform: `translate(${-piece.grip.x}%, ${-piece.grip.y}%) rotate(${placement.rotation - piece.angle}deg)`,
        }}
      >
        <img
          src={art.src}
          alt=""
          draggable={false}
          className={art.flip ? styles.flipped : styles.art}
        />
      </div>
    );
  });
}
