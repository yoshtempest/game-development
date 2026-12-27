import styles from "./styles.module.css";
import type { PlayerBattleProps } from "./types";
import { useBattleSprite } from "./hooks/useBattleSprite";
import { useFormFlash } from "./hooks/useFormFlash";
import { useHonoredRotation } from "./hooks/useHonoredRotation";
import { useSrGuaxinimSeeingSound } from "./hooks/useSrGuaxinimSeeingSound";
import { getPlayerDimensions } from "./utils/getPlayerDimensions";
import { getPlayerTransform } from "./utils/getPlayerTransform";
import { getBlinkConfig } from "./utils/getBlink";
import { BattleSprite } from "./BattleSprite";
import { YvelWeaponLayer } from "./YvelWeaponLayer";
import { PlayerShadow } from "./PlayerShadow";
import { SamuelGrimoire } from "./SamuelGrimoire";
import { PlayerOverlayEffects } from "./PlayerOverlayEffects";
import { WALL_PUSH_POSE, isPushingWall } from "@/gameRules/battle/wallPush";
import { STATUS_SPRITE_TINTS } from "@/data/battle/statusOverlays";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";
import { ProjectileConstants } from "@/data/projectile";
import { BATTLE_SPAWN } from "@/gameRules/battle/spawnPoints";
import { computeEntityShadow } from "@/utils/shadow/entityShadow";
import { isSamuelSummonPose } from "@/data/characters/samurion/battleSprites";
import { BabidiDomainConstants } from "@/data/characters/babidi";
import { getPlayerSpriteScale } from "@/data/sprites/playerSpriteScale";
import { getYvelSpriteFromSrc } from "@/data/characters/yvel/yvelSprites";
import { isYvelWeapon } from "@/data/characters/yvel/yvelWeapons";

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
    healPulse = 0,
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

  const isChargingKi = character === "ematron" && state === "charging";

  const isCrouching = ALL_PREDICATES.isCrouched(state);

  const isFallen = state === "fallen";

  const isGrabbed = Date.now() < grabbedUntil && !isFallen && !isCrouching;

  const showFlipped = isGrabbed && grabFlipped;

  const formFlash = useFormFlash(character, weapon);

  // No clarão da troca de forma o personagem fica parado, mesmo contra a parede.
  const pushingWall =
    !formFlash &&
    outroExpression === null &&
    isPushingWall({ x, state, direction });
  const poseState = pushingWall ? (WALL_PUSH_POSE[character] ?? state) : state;

  const { src, handleSpriteError, toxicPlaceholder } = useBattleSprite({
    character,
    state: formFlash ? "idle" : poseState,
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
  const spriteScale =
    character === "babidi" && babidiMachineGamaControl
      ? BabidiDomainConstants.MACHINE_GAMA_SCALE
      : getPlayerSpriteScale(src);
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
    formFlash ? styles.formFlash : "",
    mugetsuBlink === "out" ? styles.mugetsuBlinkOut : "",
    mugetsuBlink === "in" ? styles.mugetsuBlinkIn : "",
    toxicPlaceholder ? styles.babidiToxicPlaceholder : "",
    pushingWall ? styles.wallPush : "",
    state === "gutsVanish" ? styles.gutsVanish : "",
    state === "gutsDash" ? styles.gutsAppear : "",
  ]
    .filter(Boolean)
    .join(" ");

  const yvelSprite = character === "yvel" ? getYvelSpriteFromSrc(src) : null;
  const yvelWeapon = weapon && isYvelWeapon(weapon) ? weapon : null;
  const renderWeapon = (layer: "behind" | "front") =>
    yvelSprite && yvelWeapon ? (
      <YvelWeaponLayer weapon={yvelWeapon} sprite={yvelSprite} layer={layer} />
    ) : null;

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
      behind={renderWeapon("behind")}
      front={renderWeapon("front")}
    />
  );

  const groundY = BATTLE_SPAWN.player.y;

  return (
    <>
      <PlayerShadow
        x={x}
        groundY={groundY}
        direction={direction}
        src={src}
        dimensions={dimensions}
        scaledDimensions={scaledDimensions}
        shadow={shadow}
      />
      <div
        className="battleMover"
        style={{
          position: "absolute",
          width: scaledDimensions.width,
          height: scaledDimensions.height,
          left: 0,
          top: 0,
          transform: `translate(${x * dimensions.scaleX}px, ${y * dimensions.scaleY}px) translate(-50%, -100%)`,
          zIndex: 10,
          overflow: "visible",
        }}
      >
        <PlayerOverlayEffects
          isChargingKi={isChargingKi}
          scaledDimensions={scaledDimensions}
          sprite={sprite}
          character={character}
          state={state}
          direction={direction}
          activeStatuses={activeStatuses}
          babidiShieldSides={babidiShieldSides}
          onBabidiShieldEnd={onBabidiShieldEnd}
          atomicHalo={atomicHalo}
          nameTag={nameTag}
          levelUpParticles={levelUpParticles}
          healPulse={healPulse}
          weapon={weapon}
        />
        {character === "samurion" && isSamuelSummonPose(weapon) && (
          <SamuelGrimoire direction={direction} />
        )}
      </div>
    </>
  );
}
