import { memo, useState } from "react";

import { useVerticalStepFlip } from "@/hooks/useVerticalStepFlip";
import { EXPLORE_MOVE_INTERVAL } from "@/gameRules/movement/explore";
import { HEIGHT_STEP_OFFSET } from "@/gameRules/movement/levels";

import { PET_FOLLOWER_SIZE_RATIO } from "@/data/characters/pets/petFollow";
import { getMountLayerClip } from "@/data/characters/pets/mountLayers";

import { getEntityZIndex } from "@/utils/entityDepth";
import {
  petArtMirror,
  petFallbackImagePath,
  petFollowSpritePath,
  petStarStyle,
} from "@/utils/character/petVisuals";

type Props = {
  npcType: string;
  stars: number;
  gridX: number;
  gridY: number;
  height: number;
  direction: Direction;
  moving?: boolean;
  TILE_SIZE: number;
  PLAYER_SIZE: number;
  /**
   * Sobrescreve o z-index calculado. Usado no modo montado, onde o pet e o
   * jogador dividem o mesmo tile e a ordem depende da direção.
   */
  zIndex?: number;
  /**
   * Camada da montaria. No modo montado a mesma sprite é desenhada duas vezes
   * (back atrás do player, front na frente) com clip-path complementar, para o
   * personagem ficar "sentado" entre a frente e as costas do pet sem gerar
   * imagem nova. Ausente = sprite inteira (comportamento normal/seguidor).
   */
  mountLayer?: "back" | "front";
};

/**
 * Pet equipado andando um tile atrás do jogador na exploração (#513/#475).
 *
 * A maioria dos pets ainda não tem sprite de andar: cada `src` que falha
 * entra em `failed` e o componente cai para o `default.webp` do pet; se até
 * ele faltar, o pet some em vez de mostrar imagem quebrada. Guardar as falhas
 * (em vez de trocar o `src` no `onError`) evita re-tentar o arquivo ausente a
 * cada passo.
 */
export const PetFollower = memo(function PetFollower({
  npcType,
  stars,
  gridX,
  gridY,
  height,
  direction,
  moving = false,
  TILE_SIZE,
  PLAYER_SIZE,
  zIndex,
  mountLayer,
}: Props) {
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());

  // Mesmo passo alternado do player: o pet também espelha a cada tile vertical.
  const verticalFlip = useVerticalStepFlip(
    gridX,
    gridY,
    direction === "up" || direction === "down",
  );

  const candidates = [
    petFollowSpritePath(npcType, direction, moving),
    petFallbackImagePath(npcType),
  ];
  const src = candidates.find((candidate) => !failed.has(candidate));
  if (src == null) return null;

  const size = PLAYER_SIZE * PET_FOLLOWER_SIZE_RATIO;
  const starStyle = petStarStyle(stars);
  const mirror =
    (direction === "left" ? -1 : verticalFlip) * petArtMirror(npcType, src);
  // Só a camada frontal é recortada (cabeça/plumas por cima do player). A
  // camada traseira renderiza a sprite inteira atrás do player, evitando que o
  // recorte geométrico "corte" o corpo do personagem ao meio.
  const mountClip =
    mountLayer === "front"
      ? getMountLayerClip(npcType, direction).front
      : undefined;

  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        width: size,
        height: size,
        left: gridX * TILE_SIZE - 11 + (PLAYER_SIZE - size) / 2,
        top:
          gridY * TILE_SIZE +
          (PLAYER_SIZE - size) -
          height * TILE_SIZE * HEIGHT_STEP_OFFSET,
        transform: `translate(-10%, -20%) scaleX(${mirror})`,
        zIndex: zIndex ?? getEntityZIndex(gridY) - 1,
        transition: `left ${EXPLORE_MOVE_INTERVAL}ms, top ${EXPLORE_MOVE_INTERVAL}ms`,
        pointerEvents: "none",
      }}
    >
      <img
        decoding="async"
        src={src}
        alt=""
        onError={() =>
          setFailed((prev) => {
            if (prev.has(src)) return prev;
            const next = new Set(prev);
            next.add(src);
            return next;
          })
        }
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          filter: starStyle.filter,
          transform: starStyle.transform,
          transformOrigin: "bottom center",
          clipPath: mountClip,
        }}
      />
    </div>
  );
});
