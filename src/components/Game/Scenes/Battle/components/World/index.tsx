import type { ComponentProps, RefObject } from "react";
import { memo } from "react";
import { GameMap } from "@/components/Game/Map/Game";
import { BattleMap } from "@/components/Game/Map/Battle";
import { BattleEntities } from "@/components/Game/Battle/Entities";
import { PlayerBattle } from "@/components/Game/Entities/Player/Battle";
import { DamageNumbers } from "@/components/Game/Battle/Effects/DamageNumbers";
import { LootPickup } from "@/components/Game/Battle/Effects/LootPickup";
import { KokusenAnimation } from "@/components/Game/Battle/Effects/Natsuki/KokusenAnimation";
import { DivergentFistAnimation } from "@/components/Game/Battle/Effects/Natsuki/DivergentFistAnimation";
import { BlackFlashAnimation } from "@/components/Game/Battle/Effects/Natsuki/BlackFlashAnimation";
import { RewindResurrectionAnimation } from "@/components/Game/Battle/Effects/SrGuaxinim/RewindResurrection";
import { VastolordTimer } from "@/components/Game/Battle/Effects/Marshadow/VastolordTimer";
import { SkipAnimationButton } from "@/components/Game/Battle/SkipAnimationButton";
import { ChargeParticles } from "@/components/Game/Battle/Effects/ChargeParticles";
import { JumpIndicator } from "@/components/Game/Battle/Jump/indicator";
import { JumpDangerZone } from "@/components/Game/Battle/Jump/dangerZone";
import { DrikaSigiloOverlay } from "@/components/Game/Battle/Overlay/DrikaSigilo";
import {
  RemoteWorldEffects,
} from "@/components/Game/Battle/RemoteVisuals";
import type { RemoteBattleVisuals } from "@/components/Game/Battle/RemoteVisuals/types";
import { hasEnergyFrames } from "@/data/sprites/energyFrames";
import { getBossSizeMultiplier } from "@/utils/npc/getSpritePath";
import { PLAYER_SPRITE_DIVISOR } from "@/data/grid";
import type { CharacterId } from "@/data/characters/list";

const MemoBattleEntities = memo(BattleEntities);

type EntitiesProps = ComponentProps<typeof BattleEntities>;
type SecondPlayer = {
  x: number;
  y: number;
  hp?: number;
  state?: unknown;
  direction?: unknown;
  character?: unknown;
} | null;

type Props = {
  map: ComponentProps<typeof BattleMap>["map"] | undefined;
  TILE_SIZE: number;
  MAP_COLS: number;
  MAP_ROWS: number;
  PLAYER_SIZE: number;
  worldOffsetX: number;
  worldOffsetY: number;
  zoom: number;
  shakeRef: RefObject<HTMLDivElement | null>;
  cameraFocus: { x: number; y: number };
  battleScaleX: number;
  battleScaleY: number;
  battleEntitiesProps: EntitiesProps;
  remoteVisuals: RemoteBattleVisuals | null;
  secondPlayer: SecondPlayer;
  onlineConnected: boolean;
  remoteName: string;
  npc: EntitiesProps["npc"];
  npcType: string;
  battle: EntitiesProps["battle"] & {
    damageNumbers: ComponentProps<typeof DamageNumbers>["numbers"];
  };
  isAlfa: boolean;
  player: EntitiesProps["player"];
  damageTargets: ComponentProps<typeof DamageNumbers>["targets"];
  pentagramVisible: boolean;
  selectedArmIcon: string | null;
  charge: Pick<
    ComponentProps<typeof ChargeParticles>,
    "particles" | "chargeReady" | "isCharging"
  >;
  kokusenActive: boolean;
  kokusenFrame: string | null;
  divergentFistFrame: number | null;
  blackFlashActive: boolean;
  blackFlashVariant: string | null;
  rewindResurrection: ComponentProps<
    typeof RewindResurrectionAnimation
  >["resurrection"];
  lootNotifications: ComponentProps<typeof LootPickup>["notifications"];
  vastolordActive: boolean;
  vastolordRemainingMs: number;
  transformationFrame: number | null;
  skipVastolordTransform: () => void;
  honoredSequence: boolean;
  skipHonoredOne: () => void;
};

/**
 * Camada do mundo da batalha: mapa, entidades e efeitos presos à arena. Fica
 * fora da cena para que o `BattleScene` só coordene hooks e deixe aqui a
 * árvore de render — a ordem dos filhos (e o z-index implícito) é a mesma.
 */
export function BattleWorld({
  map,
  TILE_SIZE,
  MAP_COLS,
  MAP_ROWS,
  PLAYER_SIZE,
  worldOffsetX,
  worldOffsetY,
  zoom,
  shakeRef,
  cameraFocus,
  battleScaleX,
  battleScaleY,
  battleEntitiesProps,
  remoteVisuals,
  secondPlayer,
  onlineConnected,
  remoteName,
  npc,
  npcType,
  battle,
  isAlfa,
  player,
  damageTargets,
  pentagramVisible,
  selectedArmIcon,
  charge,
  kokusenActive,
  kokusenFrame,
  divergentFistFrame,
  blackFlashActive,
  blackFlashVariant,
  rewindResurrection,
  lootNotifications,
  vastolordActive,
  vastolordRemainingMs,
  transformationFrame,
  skipVastolordTransform,
  honoredSequence,
  skipHonoredOne,
}: Props) {
  const npcHeight =
    TILE_SIZE * getBossSizeMultiplier(npcType, battle.npcPhase, isAlfa);

  return (
    <div className="SceneMap">
      <GameMap
        ref={shakeRef}
        className="battleMover"
        TILE_SIZE={TILE_SIZE}
        cols={MAP_COLS}
        rows={MAP_ROWS}
        cameraX={worldOffsetX}
        cameraY={worldOffsetY}
        zoom={zoom}
        focusX={cameraFocus.x}
        focusY={cameraFocus.y}
      >
        {map && <BattleMap map={map} />}

        {npcType === "slimita" &&
          (battle.npcPhase ?? 1) >= 2 &&
          npc.jumpLandingX != null && (
            <JumpDangerZone landingX={npc.jumpLandingX} />
          )}

        <MemoBattleEntities {...battleEntitiesProps} />

        <RemoteWorldEffects
          visuals={remoteVisuals}
          position={secondPlayer}
          localPlayer={player}
          npc={npc}
          npcType={npcType}
          npcPhase={battle.npcPhase}
          isNpcDying={battle.isNpcDying}
          TILE_SIZE={TILE_SIZE}
          PLAYER_SIZE={PLAYER_SIZE}
          nameTag={remoteName}
        />
        {onlineConnected && secondPlayer && !remoteVisuals && (
          <PlayerBattle
            character={(secondPlayer.character as CharacterId) ?? "drika"}
            x={secondPlayer.x}
            y={secondPlayer.y}
            PLAYER_SIZE={PLAYER_SIZE}
            state={(secondPlayer.state as PlayerState) ?? "idle"}
            direction={(secondPlayer.direction as Direction) ?? "down"}
            nameTag={remoteName}
          />
        )}

        <DrikaSigiloOverlay
          character={player.character}
          playerX={player.x}
          playerY={player.y}
          pentagramVisible={pentagramVisible}
          selectedArmIcon={selectedArmIcon}
        />

        <ChargeParticles
          particles={charge.particles}
          playerX={player.x}
          playerY={player.y}
          chargeReady={charge.chargeReady}
          isCharging={
            charge.isCharging && !hasEnergyFrames(player.character)
          }
        />

        {npc.jumpLandingX != null &&
          !(npcType === "slimita" && (battle.npcPhase ?? 1) >= 2) && (
            <JumpIndicator landingX={npc.jumpLandingX} />
          )}

        <DamageNumbers
          numbers={battle.damageNumbers}
          scaleX={battleScaleX}
          scaleY={battleScaleY}
          targets={damageTargets}
        />
        {remoteVisuals && (
          <DamageNumbers
            numbers={remoteVisuals.scene.damageNumbers}
            scaleX={battleScaleX}
            scaleY={battleScaleY}
            targets={[
              ...damageTargets,
              {
                x: secondPlayer?.x ?? remoteVisuals.entities.player.x,
                y: secondPlayer?.y ?? remoteVisuals.entities.player.y,
                h: PLAYER_SIZE / PLAYER_SPRITE_DIVISOR,
              },
            ]}
          />
        )}

        <LootPickup
          notifications={lootNotifications}
          scaleX={battleScaleX}
          scaleY={battleScaleY}
        />

        <KokusenAnimation
          active={kokusenActive}
          frame={kokusenFrame}
          npcX={npc.x}
          npcY={npc.y}
          npcHeight={npcHeight}
        />

        <DivergentFistAnimation
          frame={divergentFistFrame}
          npcX={npc.x}
          npcY={npc.y}
          npcHeight={npcHeight}
        />

        <BlackFlashAnimation
          active={blackFlashActive}
          variant={blackFlashVariant}
          playerX={player.x}
          playerY={player.y}
        />

        <RewindResurrectionAnimation
          resurrection={rewindResurrection}
          PLAYER_SIZE={PLAYER_SIZE}
        />

        {vastolordActive && (
          <VastolordTimer remainingMs={vastolordRemainingMs} />
        )}
      </GameMap>
      {/* Fora do mapa: dentro dele a câmera empurrava o botão para fora da tela. */}
      {vastolordActive && transformationFrame != null && (
        <SkipAnimationButton
          onSkip={skipVastolordTransform}
          label="transformação"
        />
      )}
      {honoredSequence && (
        <SkipAnimationButton onSkip={skipHonoredOne} label="O mais honrado" />
      )}
    </div>
  );
}
