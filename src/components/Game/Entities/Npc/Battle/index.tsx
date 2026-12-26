import { npcPath, npcPathProjectile } from "@/utils/paths";
import { getMirrorPortrait, getMirrorSprite } from "@/utils/npc/mirrorSprite";
import {
  getSpritePath,
  getBossSizeMultiplier,
  getNpcSpriteYOffset,
} from "@/utils/npc/getSpritePath";
import { ProjectileConstants } from "@/data/projectile";
import { computeEntityShadow } from "@/utils/shadow/entityShadow";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { getViewportSize } from "@/utils/viewport";
import { useHitFlash } from "@/hooks/battle/visuals/useHitFlash";
import { usePushedPose } from "@/hooks/battle/visuals/usePushedPose";
import { hasPushedSprite } from "@/data/npc";
import { getNpcOutroSprite } from "@/data/npc/outroSprites";
import { isPetFollowSpritePath } from "@/utils/character/petVisuals";
import { escanorDomainPath } from "@/utils/paths/characters/samurion/escanorDomainPath";
import { NpcMotion } from "@/components/Game/Entities/Npc/Motion";
import { isNpcAttackLightHidden } from "@/data/battle/npcMoveHints";
import type { NpcTrait } from "@/utils/types/npc/npc";
import styles from "./styles.module.css";
import type { Props } from "./types";
import {
  NpcBloodIcon,
  NpcCutInEffect,
  NpcPiercings,
  NpcShadowSprite,
} from "./NpcBattleEffects";
import {
  computeFlipX,
  isPetArtSprite,
  resolveNpcBattleSprite,
  resolveNpcBattleSrc,
  resolveNpcFallbackSprite,
} from "./spriteHelpers";
import { useEffect, useRef, useState } from "react";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";

const HIT_FLASH_CLASS = ["", styles.hitFlashA, styles.hitFlashB] as const;

/** Edson enfurecido: o corpo inteiro puxa para o vermelho (#675). */
/** Aviso visual de cada condição do NPC, por cima da aura vermelha base. */
const TRAIT_AURAS: Partial<Record<NpcTrait, string | undefined>> = {
  frenzy: styles.frenzyAura,
  fury: styles.furyAura,
  windup: styles.windupAura,
  strike: styles.strikeAura,
  unparryable: styles.unparryableAura,
  guard: styles.guardAura,
};

const FRENZY_FILTER = "sepia(0.7) saturate(4) hue-rotate(-40deg)";

export function NPCBattle({
  x,
  y,
  TILE_SIZE,
  npcType,
  state,
  direction,
  piercings = [],
  isExploding = false,
  isHidden = false,
  isUnderground = false,
  npcPhase = 1,
  isDying = false,
  isAlfa = false,
  trait,
  scale = 1,
  isEgg = false,
  cutInEnemie = null,
  npcBleeding = false,
  ashes = false,
  isPet = false,
  purpleHole = false,
  hp,
  pushCount,
  outroResult = null,
  mirrorCharacter,
}: Props) {
  const { playSound } = useSoundEffects();
  const hitFlash = useHitFlash(hp);
  const isPushed = usePushedPose(pushCount);
  const prevIsExplodingRef = useRef(isExploding);

  const isHungryDeathRunning = npcType === "hungryDeath" && state === "run";
  const [runFrame, setRunFrame] = useState(0);
  /**
   * Pet sem arte em `follow/`: guarda o `npcType` que falhou para não repetir
   * o 404 a cada troca de estado. Sem reset por efeito — se o pet mudar, o
   * `npcType` diferente deixa de bater e a tentativa volta a valer.
   */
  const [followUnavailableFor, setFollowUnavailableFor] = useState<
    string | null
  >(null);

  useEffect(() => {
    if (!isHungryDeathRunning) {
      setRunFrame(0);
      return;
    }
    const interval = setGameInterval(() => {
      setRunFrame((f) => (f + 1) % 3);
    }, 100);
    return () => clearGameInterval(interval);
  }, [isHungryDeathRunning]);

  useEffect(() => {
    // Troca para o sprite explosion.webp -> explosion.mp3 (uma vez por transição)
    if (isExploding && !prevIsExplodingRef.current) {
      playSound("explosion");
    }
    prevIsExplodingRef.current = isExploding;
  }, [isExploding, playSound]);

  const scaleX = getViewportSize().width / ProjectileConstants.MAP_WIDTH;
  const scaleY = getViewportSize().height / ProjectileConstants.MAP_HEIGHT;

  const shadow = computeEntityShadow(
    x,
    y,
    ProjectileConstants.MAP_WIDTH,
    ProjectileConstants.MAP_HEIGHT,
  );

  const sizeMultiplier =
    getBossSizeMultiplier(npcType, npcPhase, isAlfa) * scale;
  const yOffset = getNpcSpriteYOffset(npcType);

  const showPushed =
    isPushed && !isAlfa && !isDying && hasPushedSprite(npcType);
  const { basePath } = resolveNpcBattleSprite({
    npcType,
    state,
    npcPhase,
    isAlfa,
    isPet,
    followUnavailableFor,
    showPushed,
    direction,
  });

  const src = resolveNpcBattleSrc({
    isExploding,
    outroSrc:
      outroResult && !mirrorCharacter
        ? getNpcOutroSprite(npcType, outroResult)
        : null,
    isHungryDeathRunning,
    runFrame,
    basePath: mirrorCharacter
      ? getMirrorSprite(mirrorCharacter, state)
      : basePath,
    npcPathProjectile,
    npcPath,
  });

  // Alguns bosses não possuem o sprite resolvido (ex.: idle.webp na 2ª fase).
  // Fazemos fallback em runtime: idle.webp → default.webp → walk.webp.
  const [resolvedSrc, setResolvedSrc] = useState(src);
  useEffect(() => {
    setResolvedSrc(src);
  }, [src]);

  // Arte de `follow/`/`default.webp` do pet é desenhada virada para a direita;
  // a arte de NPC é desenhada virada para a esquerda. O espelhamento segue a
  // origem do arquivo que está na tela, inclusive depois de um fallback.
  const isPetArt = isPetArtSprite(resolvedSrc, isPet);
  // Arte de personagem jogável também olha para a direita.
  const flipX = computeFlipX(isPetArt || !!mirrorCharacter, direction);

  const handleSpriteError = () => {
    if (mirrorCharacter) {
      setResolvedSrc(getMirrorPortrait(mirrorCharacter));
      return;
    }
    if (isPetFollowSpritePath(resolvedSrc)) {
      setFollowUnavailableFor(npcType);
      setResolvedSrc(
        getSpritePath(
          npcType,
          showPushed ? "pushed" : state,
          npcPhase,
          isAlfa,
        ),
      );
      return;
    }
    setResolvedSrc(resolveNpcFallbackSprite(resolvedSrc));
  };

  // ── Sprite do outro ───────────────────────────────────────────────────────
  // NPC com direito a BattleOutro não desaparece no fade da morte: troca para
  // `defeat.webp`/`victory.webp` e continua em cena, como o player faz. Sem
  // `outroResult`, o fade-out normal do `isDying`/`isUnderground` segue valendo.
  const showOutroSprite = outroResult != null;
  const hideForDeath =
    (isDying || isUnderground) && !showOutroSprite && !ashes;
  const shownSrc = ashes ? escanorDomainPath("ashes") : resolvedSrc;

  // ── Furo da esfera purple ─────────────────────────────────────────────────
  // Só aparece se a purple matou o NPC: em vez de sumir no fade, o sprite fica
  // visível e perde um pedaço circular no lado central-direito (o ponto do
  // impacto). O `%` do furo é no espaço LOCAL da imagem e precisa compensar o
  // `scaleX(-1)` da direita para o buraco cair sempre no lado direito da TELA.
  // O sprite do BattleOutro tem prioridade: a luta terminou, o NPC não some.
  const showPurpleHole =
    purpleHole && isDying && !isExploding && !showOutroSprite;
  const holeX = direction === "right" ? 28 : 72;
  const holeMask = `radial-gradient(circle at ${holeX}% 47%, transparent 0 22%, #000 23%)`;

  const visibleTrait = isNpcAttackLightHidden(trait) ? undefined : trait;
  const traitAura = visibleTrait ? TRAIT_AURAS[visibleTrait] : undefined;
  const showAura = (isAlfa || !!traitAura) && !hideForDeath && !ashes;

  // Parado e vivo: só aí o corpo respira, como o do player.
  const isIdle =
    state === "idle" && !hideForDeath && !isExploding && !ashes;

  return (
    <>
      {!isHidden && !isEgg && (
        <NpcShadowSprite
          x={x}
          TILE_SIZE={TILE_SIZE}
          sizeMultiplier={sizeMultiplier}
          scaleX={scaleX}
          scaleY={scaleY}
          flipX={flipX}
          shadow={shadow}
          resolvedSrc={shownSrc}
        />
      )}
      <div
        className="battleMover"
        style={{
          position: "absolute",
          width: TILE_SIZE * sizeMultiplier,
          height: TILE_SIZE * sizeMultiplier,
          left: 0,
          top: 0,
          transform: `translate(${x * scaleX}px, ${y * scaleY}px) translate(-50%, ${(yOffset - 1) * 100}%)`,
          zIndex: 9,
        }}
      >
        {/* 🧍 NPC (oculto quando vira alvo de bomba da killerQueen) */}
        {!isHidden && isEgg && <span className={styles.phoenixEgg} />}
        {!isHidden && showAura && !isEgg && (
          <span
            // Remonta a cada troca: o aviso precisa começar do primeiro quadro.
            key={visibleTrait ?? "alfa"}
            className={`${styles.alfaAura} ${traitAura ?? ""}`}
          />
        )}
        {!isHidden && !isEgg && (
          <NpcMotion idle={isIdle}>
          <img
            loading="lazy"
            decoding="async"
            src={shownSrc}
            onError={handleSpriteError}
            className={[
              HIT_FLASH_CLASS[hitFlash.phase],
              outroResult === "victory" && !isDying ? styles.outroVictory : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onAnimationEnd={hitFlash.endFlash}
            style={{
              // A caixa continua definindo o tamanho do NPC (o `sizeMultiplier`
              // escala todo mundo de forma consistente), mas a imagem não é mais
              // esticada: `contain` respeita a proporção do WebP e o pé fica no
              // chão. Antes, width/height 100% deformava sprites não quadrados.
              width: "100%",
              height: "100%",
              objectFit: "contain",
              objectPosition: "bottom center",
              transform: `scaleX(${flipX})`,
              position: "absolute",
              bottom: 0,
              left: 0,
              opacity: showPurpleHole ? 1 : hideForDeath ? 0 : 1,
              filter: hideForDeath
                ? "grayscale(100%)"
                : trait === "frenzy"
                  ? FRENZY_FILTER
                  : "none",
              ...(showPurpleHole
                ? {
                    maskImage: holeMask,
                    WebkitMaskImage: holeMask,
                    maskRepeat: "no-repeat",
                    WebkitMaskRepeat: "no-repeat",
                    maskSize: "100% 100%",
                    WebkitMaskSize: "100% 100%",
                  }
                : {}),
              transition: isUnderground
                ? "opacity 0.4s linear"
                : "opacity 1s linear, filter 1s linear",
            }}
          />
          </NpcMotion>
        )}

        <NpcPiercings piercings={piercings} TILE_SIZE={TILE_SIZE} />

        {cutInEnemie && (
          <NpcCutInEffect
            cutIn={cutInEnemie}
            TILE_SIZE={TILE_SIZE}
            sizeMultiplier={sizeMultiplier}
          />
        )}

        {npcBleeding && !ashes && <NpcBloodIcon TILE_SIZE={TILE_SIZE} />}
      </div>
    </>
  );
}
