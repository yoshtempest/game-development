import { useEffect, useState } from "react";

/** `url("x")` do estilo inline → `x`. */
function getArtUrl(backgroundImage: string | undefined): string | undefined {
  return backgroundImage?.match(/url\(["']?(.+?)["']?\)/)?.[1];
}

/**
 * Diz se o botão ficaria vazio: habilidade sem arte, ou com arte que ainda não
 * foi feita. Fundo de CSS falha calado, então quem descobre é uma `Image`.
 */
export function useMissingArt(backgroundImage: string | undefined): boolean {
  const url = getArtUrl(backgroundImage);
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!url) return;
    const probe = new Image();
    probe.onerror = () => setBrokenUrl(url);
    probe.src = url;
    return () => {
      probe.onerror = null;
    };
  }, [url]);

  return !url || brokenUrl === url;
}
