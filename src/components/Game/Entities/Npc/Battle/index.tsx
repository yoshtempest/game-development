import { useEffect, useRef, useState } from "react";
import { npcPath, npcPathProjectile } from "@/utils/paths";
import {
  getSpritePath,
  getBossSizeMultiplier,
  getNpcSpriteYOffset,
} from "@/utils/npc/getSpritePath";
import { ProjectileConstants } from "@/data/projectile";
import { computeEntityShadow } from "@/utils/shadow/entityShadow";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { getViewportSize } from "@/utils/viewport";
import {
  MARSHADOW_CUT_IN_ENEMIE_SRC,
  BLOOD_ICON_SRC,
} from "@/data/characters/marshadow/marshadowCutIn";
import { useHitFlash } from "@/hooks/battle/visuals/useHitFlash";
import { usePushedPose } from "@/hooks/battle/visuals/usePushedPose";
import { hasPushedSprite } from "@/data/npc";
import {
  isPetFollowSpritePath,
  petBattleFollowSpritePath,
} from "@/utils/character/petVisuals";
import styles from "./styles.module.css";
import type { Props } from "./types";


const HIT_FLASH_CLASS = ["", styles.hitFlashA, styles.hitFlashB] as const;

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
  cutInEnemie = null,
  npcBleeding = false,
  isPet = false,
  purpleHole = false,
  hp,
  pushCount,
  outroResult = null,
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
    const interval = setInterval(() => {
      setRunFrame((f) => (f + 1) % 3);
    }, 100);
    return () => clearInterval(interval);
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

  const sizeMultiplier = getBossSizeMultiplier(npcType, npcPhase, isAlfa);
  const yOffset = getNpcSpriteYOffset(npcType);

  const showPushed =
    isPushed && !isAlfa && !isDying && hasPushedSprite(npcType);
  // Pet: a prioridade é a arte de `follow/` (a mesma que acompanha o jogador
  // na exploração); se o pet não tiver essa pasta, cai na arte de batalha.
  const followPath =
    isPet && followUnavailableFor !== npcType
      ? petBattleFollowSpritePath(npcType, direction, state)
      : null;
  const basePath =
    followPath ??
    getSpritePath(
      npcType,
      showPushed ? "pushed" : state,
      npcPhase,
      isAlfa,
    );

  const src = isExploding
    ? npcPathProjectile("/explosion.webp")
    : outroResult
      ? npcPath(`/${npcType}/${outroResult}.webp`)
      : isHungryDeathRunning
        ? npcPath(`/hungryDeath/run${runFrame + 1}.webp`)
        : `${basePath}`;

  // Alguns bosses não possuem o sprite resolvido (ex.: idle.webp na 2ª fase).
  // Fazemos fallback em runtime: idle.webp → default.webp → walk.webp.
  const [resolvedSrc, setResolvedSrc] = useState(src);
  useEffect(() => {
    setResolvedSrc(src);
  }, [src]);

  // Arte de `follow/`/`default.webp` do pet é desenhada virada para a direita;
  // a arte de NPC é desenhada virada para a esquerda. O espelhamento segue a
  // origem do arquivo que está na tela, inclusive depois de um fallback.
  const isPetArt =
    isPetFollowSpritePath(resolvedSrc) ||
    (isPet && resolvedSrc.endsWith("/default.webp"));
  const flipX = isPetArt
    ? direction === "left"
      ? -1
      : 1
    : direction === "right"
      ? -1
      : 1;

  const handleSpriteError = () => {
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
    setResolvedSrc((prev) => {
      // Fallback genérico: qualquer sprite ausente → default.webp → walk.webp.
      if (prev.endsWith("/walk.webp")) return prev;
      if (prev.endsWith("/default.webp")) {
        return prev.replace(/default\.webp$/, "walk.webp");
      }
      return prev.replace(/[^/]+$/, "default.webp");
    });
  };

  // ── Sprite do outro ───────────────────────────────────────────────────────
  // NPC com direito a BattleOutro não desaparece no fade da morte: troca para
  // `defeat.webp`/`victory.webp` e continua em cena, como o player faz. Sem
  // `outroResult`, o fade-out normal do `isDying`/`isUnderground` segue valendo.
  const showOutroSprite = outroResult != null;
  const hideForDeath = (isDying || isUnderground) && !showOutroSprite;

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

  const groundY = 550;

  return (
    <>
      {!isHidden && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            width: TILE_SIZE * sizeMultiplier,
            height: TILE_SIZE * sizeMultiplier,
            left: x * scaleX,
            top: groundY * scaleY,
            transform: "translate(-50%, -100%)",
            zIndex: 8,
            pointerEvents: "none",
          }}
        >
          <img
            loading="lazy"
            decoding="async"
            src={resolvedSrc}
            style={{
              // Mesma caixa do sprite: a sombra acompanha a proporção da arte.
              width: "100%",
              height: "100%",
              objectFit: "contain",
              objectPosition: "bottom center",
              position: "absolute",
              inset: 0,
              filter: "brightness(0)",
              opacity: shadow.opacity,
              transform: `scaleX(${flipX}) translate(${shadow.offsetX}px, ${shadow.offsetY}px) scaleX(${shadow.scaleX}) scaleY(${shadow.scaleY}) skewX(${shadow.skewX}deg)`,
              transformOrigin: "bottom center",
            }}
          />
        </div>
      )}
      <div
        style={{
          position: "absolute",
          width: TILE_SIZE * sizeMultiplier,
          height: TILE_SIZE * sizeMultiplier,
          left: x * scaleX,
          top: y * scaleY,
          transform: `translate(-50%, calc(-100% + ${yOffset * 100}%))`,
          zIndex: 9,
        }}
      >
        {/* 🧍 NPC (oculto quando vira alvo de bomba da killerQueen) */}
        {!isHidden && (
          <img
            loading="lazy"
            decoding="async"
            src={resolvedSrc}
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
              filter: hideForDeath ? "grayscale(100%)" : "none",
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
        )}

        {/* 🗡️ PIERCINGS */}
        {piercings.map((p) => (
          <img
            loading="lazy"
            decoding="async"
            key={p.id}
            src={npcPathProjectile("/piercing.webp")}
            style={{
              position: "absolute",
              width: TILE_SIZE * 0.4,
              height: TILE_SIZE * 0.4,
              left: "50%",
              top: "50%",
              transform: `translate(${p.x}px, ${p.y}px)`,
              pointerEvents: "none",
            }}
          />
        ))}

        {/* ✂️ CUT-IN ENEMIE do marshadow: strike sobre o NPC (1s, ângulo aleatório) */}
        {cutInEnemie && (
          <img
            loading="lazy"
            decoding="async"
            key={cutInEnemie.key}
            src={MARSHADOW_CUT_IN_ENEMIE_SRC}
            style={{
              position: "absolute",
              width: TILE_SIZE * sizeMultiplier * 0.5,
              left: "50%",
              top: TILE_SIZE * 0.35,
              transform: `translate(-50%, -50%) rotate(${cutInEnemie.rotation}deg)`,
              pointerEvents: "none",
              zIndex: 3,
            }}
          />
        )}

        {/* 🩸 BLOOD ICON: NPC em sangramento mostra o ícone acima da imagem */}
        {npcBleeding && (
          <img
            loading="lazy"
            decoding="async"
            src={BLOOD_ICON_SRC}
            style={{
              position: "absolute",
              width: TILE_SIZE * 0.1,
              height: TILE_SIZE * 0.1,
              left: "50%",
              top: -TILE_SIZE * 0.45,
              transform: "translateX(-50%)",
              pointerEvents: "none",
              zIndex: 3,
            }}
          />
        )}
      </div>
    </>
  );
}
