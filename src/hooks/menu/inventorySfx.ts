import { resolveAsset } from "@/utils/paths";

/**
 * Toca um SFX reaproveitando um `HTMLAudioElement` por arquivo. O pool evita
 * recriar o elemento a cada movimento do menu; volume é lido no instante do
 * play pelo `getVolume` (0..100).
 */
export function playPooledSFX(
  pool: Map<string, HTMLAudioElement>,
  src: string,
  volume: number,
  getVolume: () => number,
): void {
  const resolved = resolveAsset(src);
  let audio = pool.get(resolved);

  if (!audio) {
    audio = new Audio(resolved);
    pool.set(resolved, audio);
  }

  audio.pause();
  audio.currentTime = 0;
  audio.volume = volume * (getVolume() / 100);
  audio.play().catch(() => {});
}
