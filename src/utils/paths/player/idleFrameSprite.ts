/**
 * Aplica o frame atual da animação idle sobre o sprite base resolvido.
 *
 * Troca o sufixo do primeiro frame pelo nome do frame atual (ex.:
 * `idle.webp` → `idle2.webp`, ou `idle1.webp` → `idle2.webp` no conjunto da
 * Diane) e devolve o caminho inalterado quando não há o que trocar: frame 0,
 * sequência de um só frame, ou caminho que não termina no primeiro frame
 * (crouch usa `idleCrounched.webp` e habilidades usam `starting.webp`).
 */
export function idleFrameSprite(
  baseSrc: string,
  frames: readonly string[],
  frameIndex: number,
): string {
  const frameName = frames[frameIndex];
  const baseFrameName = frames[0];

  if (
    frameIndex === 0 ||
    frameName == null ||
    baseFrameName == null ||
    frameName === baseFrameName
  ) {
    return baseSrc;
  }

  const suffix = `${baseFrameName}.webp`;
  if (!baseSrc.endsWith(suffix)) {
    return baseSrc;
  }

  return `${baseSrc.slice(0, -suffix.length)}${frameName}.webp`;
}
