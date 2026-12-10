import { memo, useState } from "react";
import { playerPath } from "@/utils/paths";
import { EXPLORE_MOVE_INTERVAL } from "@/gameRules/movement/explore";
import { HEIGHT_STEP_OFFSET } from "@/gameRules/movement/levels";
import { getEntityZIndex } from "@/utils/entityDepth";
import { MAP_GRID_COLS, MAP_GRID_ROWS } from "@/data/grid";
import { computeEntityShadow } from "@/utils/shadow/entityShadow";
import { NameTag } from "@/components/Game/Entities/NameTag";
import { LevelUpParticles } from "@/components/Game/LevelUpParticles";
import { ProfessionBadge } from "@/components/Game/ProfessionBadge";
import { motion } from "motion/react";
import type { Props } from "./types";


/**
 * `memo`: a cena de exploração re-renderiza a cada passo e as props do
 * jogador são todas primitivas — sem o bailout, `LevelUpParticles` e
 * `ProfessionBadge` remontavam junto a cada tile andado.
 */
export const Player = memo(function Player({
  character,
  direction,
  gridX,
  gridY,
  height = 0,
  TILE_SIZE,
  PLAYER_SIZE,
  hasPeru,
  moving,
  remoteName,
  emote,
}: Props) {
  const [missingEmoteSrc, setMissingEmoteSrc] = useState<string | null>(null);

  /**
   * Espelhamento alternado dos passos verticais: andando para cima/baixo o
   * sprite troca `scaleX(1)` por `scaleX(-1)` a cada tile (passo 1 → 1,
   * passo 2 → -1, passo 3 → 1 …), o que dá a leitura de passo sem arte de
   * caminhada própria para up/down. Fica em estado local porque é puramente
   * visual. Ajustar o estado durante o render é o padrão do React para derivar
   * de prop e evita um frame com o flip atrasado em relação ao tile novo. Só
   * conta passos verticais: mover em left/right não mexe na fase do up/down.
   */
  const [stepFlipState, setStepFlipState] = useState({
    gridX,
    gridY,
    verticalSteps: 0,
  });

  const isVerticalStep = direction === "up" || direction === "down";

  if (stepFlipState.gridX !== gridX || stepFlipState.gridY !== gridY) {
    setStepFlipState({
      gridX,
      gridY,
      verticalSteps: stepFlipState.verticalSteps + (isVerticalStep ? 1 : 0),
    });
  }

  const verticalFlip =
    isVerticalStep && stepFlipState.verticalSteps > 0
      ? stepFlipState.verticalSteps % 2 === 1
        ? 1
        : -1
      : 1;

  const spriteDirection = direction === "left" ? "right" : direction;
  const spriteName = moving
    ? `moving${spriteDirection.charAt(0).toUpperCase() + spriteDirection.slice(1)}`
    : spriteDirection;

  const spritePath = hasPeru
    ? `/${character}/movement/withPeru/${spriteName}.webp`
    : `/${character}/movement/${spriteName}.webp`;

  const idleSrc = playerPath(spritePath);
  const emoteSrc =
    emote && !moving ? playerPath(`/${character}/movement/${emote}.webp`) : null;
  const src = emoteSrc && emoteSrc !== missingEmoteSrc ? emoteSrc : idleSrc;

  function handleSpriteError() {
    if (src === emoteSrc) setMissingEmoteSrc(emoteSrc);
  }

  const mapWidth = TILE_SIZE * MAP_GRID_COLS;
  const mapHeight = TILE_SIZE * MAP_GRID_ROWS;
  const entityX = gridX * TILE_SIZE * 1.2;
  const entityY = gridY * TILE_SIZE - height * TILE_SIZE * HEIGHT_STEP_OFFSET;
  const shadow = computeEntityShadow(entityX, entityY, mapWidth, mapHeight);

  return (
    <>
      <div
        aria-hidden
        style={{
          position: "absolute",
          width: PLAYER_SIZE,
          height: PLAYER_SIZE,
          left: gridX * TILE_SIZE - 11,
          top: gridY * TILE_SIZE - (PLAYER_SIZE - TILE_SIZE - gridY),
          // A sombra acompanha o espelhamento do passo vertical.
          transform: `translate(-10%, -20%) scaleX(${
            direction === "left" ? -1 : verticalFlip
          })`,
          zIndex: getEntityZIndex(gridY) - 1,
          transition: `left ${EXPLORE_MOVE_INTERVAL}ms, top ${EXPLORE_MOVE_INTERVAL}ms`,
          pointerEvents: "none",
        }}
      >
        <img
          loading="lazy"
          decoding="async"
          src={src}
          onError={handleSpriteError}
          style={{
            width: "100%",
            height: "100%",
            filter: "brightness(0)",
            opacity: shadow.opacity,
            transform: `translate(${shadow.offsetX}px, ${shadow.offsetY}px) scaleX(${shadow.scaleX}) scaleY(${shadow.scaleY}) skewX(${shadow.skewX}deg)`,
            transformOrigin: "bottom center",
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          width: PLAYER_SIZE,
          height: PLAYER_SIZE,
          left: gridX * TILE_SIZE - 11,
          top: gridY * TILE_SIZE - height * TILE_SIZE * HEIGHT_STEP_OFFSET,
          transform: `translate(-10%, -20%) scaleX(${direction === "left" ? -1 : 1})`,
          zIndex: getEntityZIndex(gridY),
          transition: `left ${EXPLORE_MOVE_INTERVAL}ms, top ${EXPLORE_MOVE_INTERVAL}ms`,
        }}
      >
        {/* O flip vertical fica só no sprite: overlays (partículas, selo, nick)
            continuam presos à caixa, sem espelhar texto. */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `scaleX(${verticalFlip})`,
          }}
        >
          <motion.img
            src={src}
            onError={handleSpriteError}
            animate={
              moving
                ? {
                    y: 0,
                    rotate: 0,
                    scaleY: 1,
                  }
                : {
                    y: [0, 1, 0],
                    x: [0, 1, 0],
                    rotate: [0, 0.5, 0, -0.5, 0],
                    scaleY: [1, 1.005, 1],
                  }
            }
            transition={
              moving
                ? {
                    duration: 0.15,
                    ease: "easeOut",
                  }
                : {
                    duration: 5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </div>
        {remoteName == null ? (
          <>
            <LevelUpParticles character={character} size={PLAYER_SIZE} />
            <ProfessionBadge />
          </>
        ) : (
          <NameTag name={remoteName} mirrored={direction === "left"} />
        )}
      </div>
    </>
  );
});
