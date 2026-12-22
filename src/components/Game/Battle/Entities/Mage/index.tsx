import { useState } from "react";
import type { CSSProperties } from "react";

import { getMageGradient } from "@/data/characters/mage/elements";
import type { SpellShape } from "@/data/characters/mage/spells";
import type { MageEffect } from "@/gameRules/battle/mage/spellEffect";
import type { MageVisual } from "@/hooks/battle/player/characters/mage/types";
import { magicPath } from "@/utils/paths";

import styles from "./styles.module.css";

type Props = {
  visual: MageVisual;
  npc: { x: number; y: number };
  battleScaleX: number;
  battleScaleY: number;
};

/**
 * Artes que já falharam ao carregar. Fora do componente porque cada magia
 * lançada monta um novo: sem isto o jogo pediria o mesmo arquivo a cada uso.
 */
const missingArt = new Set<string>();

/** Forma em CSS de cada tipo de magia, usada enquanto a arte não existe. */
const SHAPE_CLASS: Record<SpellShape["kind"], string | undefined> = {
  projectile: styles.orb,
  wave: styles.wave,
  eruption: styles.spikes,
  strike: styles.bolt,
  melee: styles.slash,
  prison: styles.cage,
  freezeAll: styles.cage,
  wall: styles.wall,
  turret: styles.plant,
  shove: styles.ring,
  haste: styles.ring,
  armor: styles.ring,
  blind: styles.ring,
  channelHeal: styles.ring,
  captureSoul: styles.ring,
  necromancy: styles.ring,
};

/** Altura / largura da arte de cada tipo na arena. */
const SHAPE_ASPECT: Partial<Record<SpellShape["kind"], number>> = {
  strike: 3,
  eruption: 0.5,
  melee: 0.6,
  wall: 3,
  prison: 1.2,
  freezeAll: 1.2,
  turret: 1,
};

/** Magias que nascem no chão; as outras são centradas na altura da mão. */
const GROUNDED: ReadonlySet<SpellShape["kind"]> = new Set<SpellShape["kind"]>([
  "wave",
  "eruption",
  "strike",
  "melee",
  "prison",
  "freezeAll",
  "wall",
  "turret",
]);

function SpellSprite({
  effect,
  battleScaleX,
  battleScaleY,
}: {
  effect: MageEffect;
  battleScaleX: number;
  battleScaleY: number;
}) {
  const { spell, dir } = effect;
  const { kind } = spell.shape;
  const [missing, setMissing] = useState(() => missingArt.has(spell.id));
  // O tamanho da planta é o alcance dela; o desenho é menor que isso.
  const width = (kind === "turret" ? 110 : effect.size) * battleScaleX;
  const anchorY = GROUNDED.has(kind) ? "-100%" : "-50%";
  const style: CSSProperties = {
    left: effect.x * battleScaleX,
    top: effect.y * battleScaleY,
    width,
    height: width * (SHAPE_ASPECT[kind] ?? 1),
    transform: `translate(-50%, ${anchorY}) scaleX(${dir})`,
  };

  if (!missing) {
    return (
      <img
        className={styles.effect}
        src={magicPath(spell.id)}
        alt=""
        style={style}
        onError={() => {
          missingArt.add(spell.id);
          setMissing(true);
        }}
      />
    );
  }
  return (
    <div className={styles.effect} style={style}>
      <div
        className={SHAPE_CLASS[kind]}
        style={{ background: getMageGradient(effect.elements) }}
      />
    </div>
  );
}

/** Magias dos magos na arena e a marca da alma sobre o inimigo. */
export function MageEffects({
  visual,
  npc,
  battleScaleX,
  battleScaleY,
}: Props) {
  return (
    <>
      {visual.effects
        .filter((effect) => effect.ageMs >= 0)
        .map((effect) => (
          <SpellSprite
            key={effect.id}
            effect={effect}
            battleScaleX={battleScaleX}
            battleScaleY={battleScaleY}
          />
        ))}
      {visual.soulMarked && (
        <div
          className={styles.soulMark}
          style={{ left: npc.x * battleScaleX, top: npc.y * battleScaleY }}
        />
      )}
    </>
  );
}
