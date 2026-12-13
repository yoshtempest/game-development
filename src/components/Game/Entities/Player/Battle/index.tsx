import { NameTag } from "@/components/Game/Entities/NameTag";
import styles from "./styles.module.css";
import type { PlayerBattleProps } from "./types";
import { useBattleSprite } from "./hooks/useBattleSprite";
import { useHonoredRotation } from "./hooks/useHonoredRotation";
import { useSrGuaxinimSeeingSound } from "./hooks/useSrGuaxinimSeeingSound";
import { getPlayerDimensions } from "./utils/getPlayerDimensions";
import { getPlayerTransform } from "./utils/getPlayerTransform";
import { getBlinkConfig } from "./utils/getBlink";
import { ChargingKiEffect } from "./ChargingKiEffect";
import { BattleSprite } from "./BattleSprite";
import { AtomicHalo } from "./AtomicHalo";
import { HealEffect } from "./HealEffect";
import { BabidiShield } from "./BabidiShield";
import { StatusOverlay } from "./StatusOverlay";
import { STATUS_SPRITE_TINTS } from "@/data/battle/statusOverlays";
import { LevelUpParticles } from "@/components/Game/LevelUpParticles";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";
import { ProjectileConstants } from "@/data/projectile";
import { BATTLE_SPAWN } from "@/gameRules/battle/spawnPoints";
import { computeEntityShadow } from "@/utils/shadow/entityShadow";
import { getPlayerSpriteScale } from "@/data/sprites/playerSpriteScale";

import type { BabidiShieldSides } from "@/utils/types/character/babidi";
import type { PlayerStatusApplication } from "@/gameRules/battle/status/statusEffects";

/** Nenhum shield do babidi ativo, usado quando a prop não vem. */
const NO_BABIDI_SHIELD: BabidiShieldSides = { left: 0, right: 0 };

/** Sem status ativo (clone, avatar remoto): referência estável para o default. */
const NO_ACTIVE_STATUSES: readonly PlayerStatusApplication[] = [];

export function PlayerBattle(props: PlayerBattleProps) {
  const {
    x,
    y,
    PLAYER_SIZE,
    state,
    direction,
    character,
    weapon,
    grabbedUntil = 0,
    grabFlipped = false,
    form,
    transformationFrame = null,
    blinkSilhouette = null,
    teleportSprite = false,
    preAtomic = false,
    outroExpression = null,
    atomicHalo = false,
    atomicFlash = false,
    mugetsuBlink = null,
    levelUpParticles = false,
    babidiAttackVariant,
    sigiloPhase,
    nameTag,
    babidiMachineGamaControl = false,
    babidiToxicForm = false,
    babidiShieldSides = NO_BABIDI_SHIELD,
    onBabidiShieldEnd,
    hakai = false,
    basicComboStep,
    activeStatuses = NO_ACTIVE_STATUSES,
    divergentFistActive = false,
  } = props;

  const poisonTint = activeStatuses.some(({ status }) =>
    STATUS_SPRITE_TINTS.has(status),
  );

  const isChargingKi = character === "ematron" && state === "chargingKi";

  const isCrouching = ALL_PREDICATES.isCrouched(state);

  const isFallen = state === "fallen";

  const isGrabbed = Date.now() < grabbedUntil && !isFallen && !isCrouching;

  const showFlipped = isGrabbed && grabFlipped;

  const { src, handleSpriteError, toxicPlaceholder } = useBattleSprite({
    character,
    state,
    weapon,
    form,
    transformationFrame,
    teleportSprite,
    preAtomic,
    outroExpression,
    babidiAttackVariant,
    babidiMachineGamaControl,
    babidiToxicForm,
    hakai,
    sigiloPhase,
    basicComboStep,
    divergentFistActive,
  });

  const isMostHonored = state === "mostHonored";

  const rotationDeg = useHonoredRotation(isMostHonored);

  useSrGuaxinimSeeingSound(src);

  const dimensions = getPlayerDimensions(PLAYER_SIZE);
  const spriteScale = getPlayerSpriteScale(src);
  const scaledDimensions =
    spriteScale === 1
      ? dimensions
      : {
          ...dimensions,
          width: dimensions.width * spriteScale,
          height: dimensions.height * spriteScale,
          chargingEffectWidth: dimensions.chargingEffectWidth * spriteScale,
          chargingEffectHeight: dimensions.chargingEffectHeight * spriteScale,
        };

  const blink = getBlinkConfig(blinkSilhouette);

  const transform = getPlayerTransform({
    direction,
    rotationDeg,
    showFlipped,
    isCrouching,
    isFallen,
  });

  const shadow = computeEntityShadow(
    x,
    y,
    ProjectileConstants.MAP_WIDTH,
    ProjectileConstants.MAP_HEIGHT,
  );

  const transformOrigin =
    isCrouching || showFlipped || isMostHonored ? "bottom center" : undefined;

  const spriteClassName = [
    blink.className,
    atomicFlash ? styles.atomicFlash : "",
    mugetsuBlink === "out" ? styles.mugetsuBlinkOut : "",
    mugetsuBlink === "in" ? styles.mugetsuBlinkIn : "",
    toxicPlaceholder ? styles.babidiToxicPlaceholder : "",
  ]
    .filter(Boolean)
    .join(" ");

  const sprite = (
    <BattleSprite
      src={src}
      className={spriteClassName}
      blinkDuration={blink.duration}
      transform={transform}
      transformOrigin={transformOrigin}
      onError={handleSpriteError}
      isIdle={state === "idle"}
      poisonTint={poisonTint}
    />
  );

  const groundY = BATTLE_SPAWN.player.y;

  return (
    <>
      <div
        aria-hidden
        style={{
          position: "absolute",
          width: scaledDimensions.width,
          height: scaledDimensions.height,
          left: x * dimensions.scaleX,
          top: groundY * dimensions.scaleY,
          transform: "translate(-50%, -100%)",
          zIndex: 9,
          pointerEvents: "none",
        }}
      >
        <img
          loading="lazy"
          decoding="async"
          src={src}
          style={{
            width: "100%",
            height: "100%",
            filter: "brightness(0)",
            opacity: shadow.opacity,
            transform: `scaleX(${direction === "left" ? -1 : 1}) translate(${shadow.offsetX}px, ${shadow.offsetY}px) scaleX(${shadow.scaleX}) scaleY(${shadow.scaleY}) skewX(${shadow.skewX}deg)`,
            transformOrigin: "bottom center",
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          width: scaledDimensions.width,
          height: scaledDimensions.height,
          left: x * dimensions.scaleX,
          top: y * dimensions.scaleY,
          transform: "translate(-50%, -100%)",
          zIndex: 10,
          overflow: "visible",
        }}
      >
        {isChargingKi && (
          <ChargingKiEffect
            width={scaledDimensions.chargingEffectWidth}
            height={scaledDimensions.chargingEffectHeight}
          />
        )}

        {sprite}

        {character === "natsuki" && ALL_PREDICATES.isHeal(state) && (
          <HealEffect strong={state === "heal2"} />
        )}

        <StatusOverlay statuses={activeStatuses} />

        {/* Bloqueio do babidi: um shield por lado atacado, remontado a cada golpe
            (nonce) para repetir o blink. O `key` por lado+nonce é o que garante
            que dois lados coexistam sem que um roube a animação do outro. */}
        {onBabidiShieldEnd && babidiShieldSides.left > 0 && (
          <BabidiShield
            key={`babidi-shield-left-${babidiShieldSides.left}`}
            side="left"
            nonce={babidiShieldSides.left}
            onEnd={onBabidiShieldEnd}
          />
        )}

        {onBabidiShieldEnd && babidiShieldSides.right > 0 && (
          <BabidiShield
            key={`babidi-shield-right-${babidiShieldSides.right}`}
            side="right"
            nonce={babidiShieldSides.right}
            onEnd={onBabidiShieldEnd}
          />
        )}

        {atomicHalo && character === "marshadow" && <AtomicHalo />}

        {nameTag && <NameTag name={nameTag} />}

        {levelUpParticles && (
          <LevelUpParticles
            character={character}
            size={Math.round(scaledDimensions.height)}
          />
        )}
      </div>
    </>
  );
}
