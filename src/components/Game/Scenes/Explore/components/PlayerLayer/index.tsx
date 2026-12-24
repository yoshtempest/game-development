import { Player } from "@/components/Game/Entities/Player";
import type { Props as PlayerProps } from "@/components/Game/Entities/Player/types";
import { PetFollower } from "@/components/Game/Entities/PetFollower";
import { QuestDirectionArrow } from "@/components/Game/Quest/Indicator";
import { isPetHidden, type PetTrail } from "@/gameRules/movement/petFollow";
import { getEntityZIndex } from "@/utils/entityDepth";
import { getNpcCenterX } from "@/utils/npcCenter";
import type { ExplorePet } from "@/utils/character/explorePet";
import styles from "./styles.module.css";

type Props = {
  character: PlayerProps["character"];
  direction: Direction;
  gridX: number;
  gridY: number;
  height: number;
  hasPeru?: boolean;
  moving?: boolean;
  emote?: PlayerProps["emote"];
  pet: ExplorePet | null;
  mounted: boolean;
  petTrail: PetTrail;
  TILE_SIZE: number;
  PLAYER_SIZE: number;
  questDirection?: Direction | null;
  /** Nick de outro jogador online; presente = camada de um avatar remoto. */
  remoteName?: PlayerProps["remoteName"];
  remoteFriend?: PlayerProps["remoteFriend"];
  /** Encolhe e some no portal do tile atual, junto do pet. */
  enteringPortal?: boolean;
};

/**
 * Camada do jogador na exploração: pet seguidor, montaria (pet base + player +
 * frente do pet), player a pé e seta de direção da quest. A ordem dos filhos
 * preserva o empilhamento original.
 */
export function ExplorePlayerLayer({
  character,
  direction,
  gridX,
  gridY,
  height,
  hasPeru,
  moving,
  emote,
  pet,
  mounted,
  petTrail,
  TILE_SIZE,
  PLAYER_SIZE,
  questDirection,
  remoteName,
  remoteFriend,
  enteringPortal = false,
}: Props) {
  return (
    <div
      className={enteringPortal ? styles.entering : styles.layer}
      style={
        enteringPortal
          ? {
              zIndex: getEntityZIndex(gridY),
              transformOrigin: `${getNpcCenterX(gridX, TILE_SIZE)}px ${(gridY + 0.3) * TILE_SIZE}px`,
            }
          : undefined
      }
    >
      {pet && !mounted && !isPetHidden(petTrail) && (
        <PetFollower
          npcType={pet.npcType}
          stars={pet.stars}
          gridX={petTrail.follower.gridX}
          gridY={petTrail.follower.gridY}
          height={petTrail.follower.height}
          direction={petTrail.follower.direction}
          moving={moving}
          TILE_SIZE={TILE_SIZE}
          PLAYER_SIZE={PLAYER_SIZE}
        />
      )}

      {/* Montado: pet e personagem dividem o mesmo tile/direção. A mesma
          sprite do pet é desenhada 2x: inteira atrás (costas/base) e só a
          região frontal recortada na frente — o player fica no meio, sentado
          sobre a montaria, sem gerar imagem nova. */}
      {pet &&
        mounted &&
        (() => {
          const baseZ = getEntityZIndex(gridY);
          // Ordem visual (frente->trás): frente do pet, player, base do pet.
          const backZ = baseZ + 1;
          const playerZ = baseZ + 3;
          const frontZ = baseZ + 4;
          return (
            <>
              <PetFollower
                npcType={pet.npcType}
                stars={pet.stars}
                gridX={gridX}
                gridY={gridY}
                height={height}
                direction={direction}
                moving={moving}
                TILE_SIZE={TILE_SIZE}
                PLAYER_SIZE={PLAYER_SIZE}
                zIndex={backZ}
                mountLayer="back"
              />
              <Player
                character={character}
                direction={direction}
                gridX={gridX}
                gridY={gridY}
                height={height}
                TILE_SIZE={TILE_SIZE}
                PLAYER_SIZE={PLAYER_SIZE}
                hasPeru={hasPeru}
                moving={moving}
                emote={emote}
                remoteName={remoteName}
                remoteFriend={remoteFriend}
                zIndex={playerZ}
              />
              <PetFollower
                npcType={pet.npcType}
                stars={pet.stars}
                gridX={gridX}
                gridY={gridY}
                height={height}
                direction={direction}
                moving={moving}
                TILE_SIZE={TILE_SIZE}
                PLAYER_SIZE={PLAYER_SIZE}
                zIndex={frontZ}
                mountLayer="front"
              />
            </>
          );
        })()}

      {!(pet && mounted) && (
        <Player
          character={character}
          direction={direction}
          gridX={gridX}
          gridY={gridY}
          height={height}
          TILE_SIZE={TILE_SIZE}
          PLAYER_SIZE={PLAYER_SIZE}
          hasPeru={hasPeru}
          moving={moving}
          emote={emote}
          remoteName={remoteName}
          remoteFriend={remoteFriend}
        />
      )}

      {questDirection && (
        <QuestDirectionArrow
          gridX={gridX}
          gridY={gridY}
          TILE_SIZE={TILE_SIZE}
          PLAYER_SIZE={PLAYER_SIZE}
          direction={questDirection}
        />
      )}
    </div>
  );
}
