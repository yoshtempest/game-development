import { useState, type MouseEvent } from "react";

import { YvelWeaponLayer } from "@/components/Game/Entities/Player/Battle/YvelWeaponLayer";
import type { WeaponPlacement } from "@/data/characters/yvel/weaponPlacements";
import {
  YVEL_SPRITE_FILES,
  type YvelSprite,
} from "@/data/characters/yvel/yvelSprites";
import {
  DEFAULT_YVEL_WEAPON,
  YVEL_WEAPONS,
  YVEL_WEAPON_LABELS,
  type YvelWeapon,
} from "@/data/characters/yvel/yvelWeapons";
import {
  getYvelWeaponPlacement,
  hasYvelWeaponOverride,
  resetYvelWeaponPlacement,
  saveYvelWeaponPlacement,
} from "@/services/yvel/placementOverrides";
import { playerPath } from "@/utils/paths";

import { AdminButton } from "../AdminButton";
import { formatWeaponPlacements } from "./formatPlacements";
import styles from "./styles.module.css";

const SPRITES = Object.keys(YVEL_SPRITE_FILES) as YvelSprite[];

type NumericField = "x" | "y" | "rotation" | "scale";

/** Fora de 0–100% a mão ficaria longe da imagem, mas o cabo pode passar dela. */
const FIELDS: readonly {
  key: NumericField;
  label: string;
  min: number;
  max: number;
  step: number;
}[] = [
  { key: "x", label: "Posição X (%)", min: -20, max: 120, step: 1 },
  { key: "y", label: "Posição Y (%)", min: -20, max: 120, step: 1 },
  { key: "rotation", label: "Rotação (°)", min: -180, max: 180, step: 1 },
  { key: "scale", label: "Escala", min: 0.1, max: 3, step: 0.05 },
];

/**
 * Editor visual das armas do Yvel (issue #750): ajusta a posição, a rotação e
 * a escala de cada arma em cada sprite, com a mesma camada que a batalha usa.
 *
 * O ajuste é salvo no aparelho e já vale na próxima batalha dele; "Copiar
 * código" gera as linhas do arquivo da arma para valer para todo mundo.
 */
export function AdminYvelWeapons() {
  const [weapon, setWeapon] = useState<YvelWeapon>(DEFAULT_YVEL_WEAPON);
  const [sprite, setSprite] = useState<YvelSprite>("idle");
  const [pieceIndex, setPieceIndex] = useState(0);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  // Os encaixes moram no módulo de ajustes, não no React: o contador só pede
  // um novo render depois de gravar.
  const [, setRevision] = useState(0);

  const placements = getYvelWeaponPlacement(weapon, sprite);
  const index = Math.min(pieceIndex, placements.length - 1);
  const placement = placements[index];

  const refresh = () => {
    setCopyStatus(null);
    setRevision((revision) => revision + 1);
  };

  const update = (change: Partial<WeaponPlacement>) => {
    saveYvelWeaponPlacement(
      weapon,
      sprite,
      placements.map((current, i) =>
        i === index ? { ...current, ...change } : current,
      ),
    );
    refresh();
  };

  const handleStageClick = (event: MouseEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    update({
      x: Math.round(((event.clientX - box.left) / box.width) * 100),
      y: Math.round(((event.clientY - box.top) / box.height) * 100),
    });
  };

  const handleCopy = () => {
    navigator.clipboard
      .writeText(formatWeaponPlacements(weapon))
      .then(() => setCopyStatus("Código copiado."))
      .catch(() => setCopyStatus("O navegador bloqueou a cópia."));
  };

  if (!placement) return null;

  return (
    <section className={styles.section}>
      <div className={styles.stage}>
        <div
          className={styles.sprite}
          onClick={handleStageClick}
          title="Clique para colocar a mão da arma aqui"
        >
          <YvelWeaponLayer weapon={weapon} sprite={sprite} layer="behind" />
          <img
            src={playerPath(`/yvel/inFight/${YVEL_SPRITE_FILES[sprite]}.webp`)}
            alt={`Yvel em ${sprite}`}
            className={styles.body}
            draggable={false}
          />
          <YvelWeaponLayer weapon={weapon} sprite={sprite} layer="front" />
          <span
            className={styles.grip}
            style={{ left: `${placement.x}%`, top: `${placement.y}%` }}
          />
        </div>
      </div>

      <div className={styles.controls}>
        <label className={styles.field}>
          Arma
          <select
            value={weapon}
            onChange={(event) => {
              setWeapon(event.target.value as YvelWeapon);
              setPieceIndex(0);
              setCopyStatus(null);
            }}
          >
            {YVEL_WEAPONS.map((id) => (
              <option key={id} value={id}>
                {YVEL_WEAPON_LABELS[id]}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.field}>
          Sprite
          <select
            value={sprite}
            onChange={(event) => setSprite(event.target.value as YvelSprite)}
          >
            {SPRITES.map((id) => (
              <option key={id} value={id}>
                {id}
                {hasYvelWeaponOverride(weapon, id) ? " (ajustado)" : ""}
              </option>
            ))}
          </select>
        </label>

        {placements.length > 1 && (
          <label className={styles.field}>
            Mão
            <select
              value={index}
              onChange={(event) => setPieceIndex(Number(event.target.value))}
            >
              <option value={0}>Principal</option>
              <option value={1}>De apoio</option>
            </select>
          </label>
        )}

        {FIELDS.map(({ key, label, min, max, step }) => (
          <label key={key} className={styles.field}>
            {label}
            <span className={styles.range}>
              <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={placement[key]}
                onChange={(event) =>
                  update({ [key]: Number(event.target.value) })
                }
              />
              <output>{placement[key]}</output>
            </span>
          </label>
        ))}

        <label className={styles.check}>
          <input
            type="checkbox"
            checked={placement.behind ?? false}
            onChange={(event) => update({ behind: event.target.checked })}
          />
          Atrás do corpo
        </label>

        <div className={styles.actions}>
          <AdminButton variant="primary" onClick={handleCopy}>
            Copiar código
          </AdminButton>
          <AdminButton
            onClick={() => {
              resetYvelWeaponPlacement(weapon, sprite);
              refresh();
            }}
          >
            Restaurar sprite
          </AdminButton>
        </div>
        <p className={styles.hint} role="status">
          {copyStatus ??
            `Para valer para todos, cole em weaponPlacements/${weapon.charAt(4).toLowerCase()}${weapon.slice(5)}.ts.`}
        </p>
      </div>
    </section>
  );
}
