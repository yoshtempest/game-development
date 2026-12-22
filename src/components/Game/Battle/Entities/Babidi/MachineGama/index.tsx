import type { CSSProperties } from "react";

import { getPlayerDimensions } from "@/components/Game/Entities/Player/Battle/utils/getPlayerDimensions";
import { BabidiDomainConstants } from "@/data/characters/babidi";
import type { MachineGamaState } from "@/hooks/battle/player/characters/babidi/domainExpansion/useBabidiDomainExpansion";
import { npcPathProjectile, playerAbilityPath } from "@/utils/paths";

import styles from "./styles.module.css";

type Props = {
  machineGama: MachineGamaState;
  PLAYER_SIZE: number;
  battleScaleX: number;
  battleScaleY: number;
};

const SMALL_BLASTS = 10;
const SHARD_GRID = 4;
/** Sprite que treme e se estilhaça: não existe arte própria da explosão. */
const BROKEN_SPRITE = "idle";

/** Fração determinística de 0 a 1: o espalhamento não pode mudar a cada render. */
function scatter(index: number, seed: number): number {
  const value = Math.sin(index * 127.1 + seed * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function gamaSprite(state: string): string {
  return playerAbilityPath(
    "babidi",
    "domainExpansion",
    `machineGama/${state}.webp`,
  );
}

/** Explosões pequenas que pipocam em volta do sprite que treme. */
function SmallBlasts({ size }: { size: number }) {
  return (
    <>
      {Array.from({ length: SMALL_BLASTS }, (_, i) => (
        <img
          key={i}
          className={styles.smallBlast}
          src={npcPathProjectile("/explosion.webp")}
          alt=""
          style={{
            left: `${scatter(i, 1) * 90 + 5}%`,
            top: `${scatter(i, 2) * 90 + 5}%`,
            width: size * (0.2 + scatter(i, 3) * 0.15),
            animationDelay: `${(i / SMALL_BLASTS) * (BabidiDomainConstants.EXPLOSION_MS - 300)}ms`,
          }}
        />
      ))}
    </>
  );
}

/** Pedaços do sprite recortado, arremessados do centro para fora. */
function Shards({ size }: { size: number }) {
  const piece = size / SHARD_GRID;
  return (
    <>
      {Array.from({ length: SHARD_GRID * SHARD_GRID }, (_, i) => {
        const col = i % SHARD_GRID;
        const row = Math.floor(i / SHARD_GRID);
        const fromCenterX = col - (SHARD_GRID - 1) / 2;
        const fromCenterY = row - (SHARD_GRID - 1) / 2;
        const reach = piece * (1.6 + scatter(i, 4));
        const style = {
          left: col * piece,
          top: row * piece,
          width: piece,
          height: piece,
          "--fly-x": `${fromCenterX * reach}px`,
          "--fly-y": `${fromCenterY * reach - piece}px`,
          "--spin": `${(scatter(i, 5) - 0.5) * 720}deg`,
          animationDuration: `${BabidiDomainConstants.SHATTER_MS}ms`,
        } as CSSProperties;
        // A imagem inteira deslocada dentro de cada pedaço: o recorte respeita o
        // `contain` do sprite sem precisar saber a proporção do arquivo.
        return (
          <div key={i} className={styles.shard} style={style}>
            <img
              className={styles.sprite}
              src={gamaSprite(BROKEN_SPRITE)}
              alt=""
              style={{
                width: size,
                height: size,
                left: -col * piece,
                top: -row * piece,
              }}
            />
          </div>
        );
      })}
    </>
  );
}

/** Machine Gama sozinho na arena, no mesmo tamanho da forma controlada. */
export function BabidiMachineGama({
  machineGama,
  PLAYER_SIZE,
  battleScaleX,
  battleScaleY,
}: Props) {
  if (!machineGama) return null;

  const size =
    getPlayerDimensions(PLAYER_SIZE).height *
    BabidiDomainConstants.MACHINE_GAMA_SCALE;
  const exploding = machineGama.state === "exploding";
  const shattered = machineGama.state === "shattered";

  return (
    <div
      className={styles.gama}
      style={{
        left: machineGama.x * battleScaleX,
        top: machineGama.y * battleScaleY,
        width: size,
        height: size,
      }}
    >
      {!shattered && (
        <img
          className={exploding ? styles.shaking : styles.sprite}
          src={gamaSprite(exploding ? BROKEN_SPRITE : machineGama.state)}
          alt="Machine Gama"
        />
      )}
      {exploding && <SmallBlasts size={size} />}
      {shattered && (
        <>
          <Shards size={size} />
          <img
            className={styles.bigBlast}
            src={npcPathProjectile("/explosion.webp")}
            alt=""
          />
        </>
      )}
    </div>
  );
}
