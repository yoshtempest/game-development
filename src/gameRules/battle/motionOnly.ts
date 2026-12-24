const MOTION_KEYS = new Set(["x", "y", "velY", "groundY"]);

/**
 * A entidade mudou em algo além da posição (pose, direção, status…)?
 *
 * Posição pode esperar o próximo desenho, porque o CSS interpola o caminho. Uma
 * troca de pose não tem meio-termo e atrasada é sentida como atraso no golpe.
 */
export function hasPoseChange<T extends object>(shown: T, next: T): boolean {
  const keys = Object.keys(next) as (keyof T)[];
  return (
    keys.length !== Object.keys(shown).length ||
    keys.some(
      (key) => !MOTION_KEYS.has(key as string) && shown[key] !== next[key],
    )
  );
}

/** O mesmo para listas (summons, aliados): entrou, saiu ou mudou de pose. */
export function hasListPoseChange<T extends object>(
  shown: T[],
  next: T[],
): boolean {
  return (
    shown.length !== next.length ||
    next.some((item, i) => {
      const before = shown[i];
      return !before || (item !== before && hasPoseChange(before, item));
    })
  );
}
