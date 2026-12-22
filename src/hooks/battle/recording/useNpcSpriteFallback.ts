import { useEffect, useState } from "react";

import { resolveNpcFallbackSprite } from "@/components/Game/Entities/Npc/Battle/spriteHelpers";

/**
 * Sprite de NPC com a mesma cadeia de fallback da batalha: estado sem arte cai
 * em `default.webp` e depois em `walk.webp`, em vez de imagem quebrada.
 */
export function useNpcSpriteFallback(src: string) {
  const [resolved, setResolved] = useState(src);

  useEffect(() => {
    setResolved(src);
  }, [src]);

  function onError() {
    setResolved(resolveNpcFallbackSprite);
  }

  return { src: resolved, onError };
}
