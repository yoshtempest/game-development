import { memo, useState } from "react";

import { useVerticalStepFlip } from "@/hooks/useVerticalStepFlip";
import { playerPath } from "@/utils/paths";
import { EXPLORE_MOVE_INTERVAL } from "@/gameRules/movement/explore";
import { HEIGHT_STEP_OFFSET } from "@/gameRules/movement/levels";
import { getEntityZIndex } from "@/utils/entityDepth";
import { MAP_GRID_COLS, MAP_GRID_ROWS } from "@/data/grid";
import { getPlayerSpriteScale } from "@/data/sprites/playerSpriteScale";
import { computeEntityShadow } from "@/utils/shadow/entityShadow";
import { NameTag } from "@/components/Game/Entities/NameTag";
import { ExploreHealAura } from "@/components/Game/ExploreHealAura";
import { LevelUpParticles } from "@/components/Game/LevelUpParticles";
import { ProfessionBadge } from "@/components/Game/ProfessionBadge";
import { motion } from "motion/react";
import type { Props } from "./types";

import styles from "./styles.module.css";

/**
 * Espera (issue #663): olha para os dois lados e dá dois pulinhos impacientes.
 * O espelhamento em X fica no CSS (`styles.waitingFlip`) para a troca de lado
 * ser instantânea; aqui ficam só os pulinhos e a leve rotação.
 */
const WAITING_MOTION = {
  x: 0,
  y: [0, 0, 0, 0, -5, 0, -5, 0, 0],
  rotate: [0, 0, 0, 0, -2, 0, 2, 0, 0],
  scaleX: 1,
  scaleY: [1, 1, 1, 1, 1.03, 0.97, 1.03, 0.97, 1],
};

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
  zIndex,
  remoteName,
  remoteFriend,
  emote,
}: Props) {
  const [missingEmoteSrc, setMissingEmoteSrc] = useState<string | null>(null);
  const [missingMountSrc, setMissingMountSrc] = useState<string | null>(null);

  /**
   * Espelhamento alternado dos passos verticais (up/down): o sprite troca
   * `scaleX(1)` por `scaleX(-1)` a cada tile, dando a leitura de passo sem arte
   * de caminhada própria. Left/right seguem com o espelhamento de sempre.
   */
  const verticalFlip = useVerticalStepFlip(
    gridX,
    gridY,
    direction === "up" || direction === "down",
  );

  const spriteDirection = direction === "left" ? "right" : direction;
  const spriteName = moving
    ? `moving${spriteDirection.charAt(0).toUpperCase() + spriteDirection.slice(1)}`
    : spriteDirection;

  // Montado na montaria: usa a pasta withMount e fica menor/mais alto (sentado).
  const mounted = hasPeru ?? false;

  // Personagem sem arte `withMount/` monta com o sprite a pé, em vez de sumir.
  const walkSrc = playerPath(`/${character}/movement/${spriteName}.webp`);
  const mountSrc = playerPath(
    `/${character}/movement/withMount/${spriteName}.webp`,
  );
  const idleSrc = mounted && mountSrc !== missingMountSrc ? mountSrc : walkSrc;
  const emoteSrc =
    emote && !moving ? playerPath(`/${character}/movement/${emote}.webp`) : null;
  const src = emoteSrc && emoteSrc !== missingEmoteSrc ? emoteSrc : idleSrc;

  // Sem arte de espera, o sprite parado olha em volta e bate o pé.
  const isWaiting = emote === "waiting" && !moving;

  // Escala por exceção (lista em data/sprites/playerSpriteScale.ts).
  const spriteScale = getPlayerSpriteScale(src);
  const displaySize = (mounted ? PLAYER_SIZE * 0.82 : PLAYER_SIZE) * spriteScale;
  const mountCenterX = (PLAYER_SIZE - displaySize) / 2;

  function handleSpriteError() {
    if (src === emoteSrc) setMissingEmoteSrc(emoteSrc);
    else if (src === mountSrc) setMissingMountSrc(mountSrc);
  }

  const mapWidth = TILE_SIZE * MAP_GRID_COLS;
  const mapHeight = TILE_SIZE * MAP_GRID_ROWS;
  const entityX = gridX * TILE_SIZE * 1.2;
  const entityY = gridY * TILE_SIZE - height * TILE_SIZE * HEIGHT_STEP_OFFSET;
  const shadow = computeEntityShadow(entityX, entityY, mapWidth, mapHeight);

  const baseZIndex = zIndex ?? getEntityZIndex(gridY);

  return (
    <>
      <div
        aria-hidden
        style={{
          position: "absolute",
          width: displaySize - 20,
          height: displaySize,
          left: gridX * TILE_SIZE - 11 + mountCenterX,
          top:
            gridY * TILE_SIZE -
            (PLAYER_SIZE - TILE_SIZE - gridY),
          // A sombra acompanha o espelhamento do passo vertical.
          transform: `translate(-10%, -20%) scaleX(${
            direction === "left" ? -1 : verticalFlip
          })`,
          opacity: shadow.opacity,
          zIndex: baseZIndex - 1,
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
          width: displaySize,
          height: displaySize,
          left: gridX * TILE_SIZE - 11 + mountCenterX,
          top:
            gridY * TILE_SIZE -
            height * TILE_SIZE * HEIGHT_STEP_OFFSET +
            10,
          transform: `translate(-10%, -20%) scaleX(${direction === "left" ? -1 : 1})`,
          zIndex: baseZIndex,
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
          <div
            className={isWaiting ? styles.waitingFlip : undefined}
            style={{ position: "absolute", inset: 0 }}
          >
            <motion.img
              src={src}
              onError={handleSpriteError}
              animate={
                moving
                  ? {
                      x: 0,
                      y: 0,
                      rotate: 0,
                      scaleX: 1,
                      scaleY: 1,
                    }
                  : isWaiting
                    ? WAITING_MOTION
                    : {
                        y: [0, 1, 0],
                        x: [0, 1, 0],
                        rotate: [0, 0.5, 0, -0.5, 0],
                        scaleX: 1,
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
                      duration: isWaiting ? 4 : 5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
              }
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          </div>
        </div>
        {remoteName == null ? (
          <>
            <LevelUpParticles character={character} size={PLAYER_SIZE} />
            <ExploreHealAura
              character={character}
              resting={emote === "sitting" && !moving}
            />
            <ProfessionBadge />
          </>
        ) : (
          <NameTag name={remoteName} mirrored={direction === "left"} friend={remoteFriend} />
        )}
      </div>
    </>
  );
});
