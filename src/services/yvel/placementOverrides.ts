import {
  YVEL_WEAPON_PLACEMENTS,
  type WeaponPlacement,
} from "@/data/characters/yvel/weaponPlacements";
import type { YvelSprite } from "@/data/characters/yvel/yvelSprites";
import type { YvelWeapon } from "@/data/characters/yvel/yvelWeapons";
import { YVEL_PLACEMENT_OVERRIDES_KEY } from "@/data/storageKeys";

type Overrides = Partial<
  Record<YvelWeapon, Partial<Record<YvelSprite, WeaponPlacement[]>>>
>;

/** Lido uma vez: a batalha consulta o encaixe a cada frame. */
let cache: Overrides | null = null;

function isPlacement(value: unknown): value is WeaponPlacement {
  if (typeof value !== "object" || value === null) return false;
  const placement = value as Record<string, unknown>;
  return ["x", "y", "rotation", "scale"].every((key) =>
    Number.isFinite(placement[key]),
  );
}

function read(): Overrides {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(YVEL_PLACEMENT_OVERRIDES_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    cache = parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    cache = {};
  }
  return cache;
}

function write(next: Overrides): void {
  cache = next;
  try {
    localStorage.setItem(YVEL_PLACEMENT_OVERRIDES_KEY, JSON.stringify(next));
  } catch {
    // Storage cheio ou bloqueado: o ajuste vale só até recarregar.
  }
}

/** Encaixe em vigor: o ajuste do editor vence a tabela do jogo. */
export function getYvelWeaponPlacement(
  weapon: YvelWeapon,
  sprite: YvelSprite,
): readonly WeaponPlacement[] {
  const base = YVEL_WEAPON_PLACEMENTS[weapon][sprite];
  const override = read()[weapon]?.[sprite];
  // Valida na leitura: a chave é editável à mão e a tabela pode ter mudado o
  // número de peças da arma desde que o ajuste foi salvo.
  return Array.isArray(override) &&
    override.length === base.length &&
    override.every(isPlacement)
    ? override
    : base;
}

export function hasYvelWeaponOverride(
  weapon: YvelWeapon,
  sprite: YvelSprite,
): boolean {
  return read()[weapon]?.[sprite] !== undefined;
}

export function saveYvelWeaponPlacement(
  weapon: YvelWeapon,
  sprite: YvelSprite,
  placements: WeaponPlacement[],
): void {
  const current = read();
  write({ ...current, [weapon]: { ...current[weapon], [sprite]: placements } });
}

/** Volta o sprite ao encaixe da tabela do jogo. */
export function resetYvelWeaponPlacement(
  weapon: YvelWeapon,
  sprite: YvelSprite,
): void {
  const current = read();
  const sprites = { ...current[weapon] };
  delete sprites[sprite];
  write({ ...current, [weapon]: sprites });
}
