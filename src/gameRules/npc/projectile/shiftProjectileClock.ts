/**
 * Empurra os instantes de parede de um projétil pela duração de uma pausa.
 *
 * Parar o loop congela a posição, mas aviso da chuva, projétil fincado e
 * explosão no chão contam por `Date.now()`: sem o empurrão o tempo de menu
 * contaria como tempo de batalha e eles venceriam assim que ele fechasse.
 */
export function shiftProjectileClock(
  projectile: Projectile,
  pausedMs: number,
): Projectile {
  const createdAt = projectile.createdAt + pausedMs;

  if (projectile.variant === "rain") {
    return {
      ...projectile,
      createdAt,
      warningStartTime: projectile.warningStartTime + pausedMs,
    };
  }

  if (projectile.variant === "ground" && projectile.impactedAt !== undefined) {
    return {
      ...projectile,
      createdAt,
      impactedAt: projectile.impactedAt + pausedMs,
    };
  }

  return { ...projectile, createdAt };
}
