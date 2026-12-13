import { useState } from "react";
import type { CSSProperties } from "react";

import {
  raparigaCatSprite,
  RAPARIGA_CATS,
} from "@/data/characters/pets/petSkills";
import { ProjectileConstants } from "@/data/projectile";
import { npcPathPets } from "@/utils/paths";
import type { PetSkillVisual } from "@/hooks/battle/player/pets/petSkill/types";

import styles from "./styles.module.css";

type Props = {
  visual: PetSkillVisual | null;
  player: { x: number; y: number };
  battleScaleX: number;
  battleScaleY: number;
  TILE_SIZE: number;
};

const TORNADO_SRC = npcPathPets("turkey/tornado.webp");
const TSUNAMI_SRC = npcPathPets("leviathan/tsunami.webp");

type CatSpriteProps = {
  catId: Extract<PetSkillVisual, { kind: "cat" }>["catId"];
  style: CSSProperties;
};

/**
 * O gato da Rapariga usa os arquivos de `pets/rapariga/cats/`. Se um deles
 * faltar no build, a imagem simplesmente some — a habilidade em si já foi
 * resolvida pelos funis de dano/cura, então não há efeito de jogo perdido.
 */
function CatSprite({ catId, style }: CatSpriteProps) {
  const [missing, setMissing] = useState(false);
  if (missing) return null;

  return (
    <img
      loading="lazy"
      decoding="async"
      src={raparigaCatSprite(catId)}
      alt={RAPARIGA_CATS[catId].name}
      className={styles.cat}
      style={style}
      onError={() => setMissing(true)}
    />
  );
}

/**
 * Apresentação das habilidades dos pets na arena. Cada variante vem de um
 * evento emitido por `runPetSkill` (regra) e não decide nada: dano, cegueira,
 * empurrão e congelamento já foram aplicados antes do visual aparecer.
 */
export function PetSkillEffects({
  visual,
  player,
  battleScaleX,
  battleScaleY,
  TILE_SIZE,
}: Props) {
  if (!visual) return null;

  if (visual.kind === "cat") {
    return (
      <CatSprite
        key={visual.nonce}
        catId={visual.catId}
        style={{
          left: player.x * battleScaleX,
          top: player.y * battleScaleY,
          height: TILE_SIZE * 1.4,
        }}
      />
    );
  }

  const distance =
    visual.dir > 0
      ? ProjectileConstants.MAP_WIDTH - visual.fromX
      : visual.fromX;
  const travel = visual.dir * distance * battleScaleX;

  if (visual.kind === "tornado") {

    return (
      <img
        key={visual.nonce}
        loading="lazy"
        decoding="async"
        src={TORNADO_SRC}
        alt=""
        className={styles.tornado}
        style={
          {
            left: visual.fromX * battleScaleX,
            top: player.y * battleScaleY,
            height: TILE_SIZE * 4,
            "--travel": `${travel}px`,
          } as CSSProperties & { "--travel": string }
        }
      />
    );
  }

  // Tsunami: a onda sai da posição do jogador e varre até a borda do lado do
  // inimigo. A distância em px reusa a escala da arena, não o viewport direto.
  // Flip: padrão scaleX(-1); inimigo à esquerda (dir < 0) => scaleX(1).
  const tsunamiFlip = visual.dir < 0 ? 1 : -1;

  return (
    <img
      key={visual.nonce}
      loading="lazy"
      decoding="async"
      src={TSUNAMI_SRC}
      alt=""
      className={styles.tsunami}
      style={
        {
          left: visual.fromX * battleScaleX,
          top: player.y * battleScaleY,
          height: TILE_SIZE * 4,
          "--travel": `${travel}px`,
          "--flip": tsunamiFlip,
        } as CSSProperties & { "--travel": string; "--flip": number }
      }
    />
  );
}
