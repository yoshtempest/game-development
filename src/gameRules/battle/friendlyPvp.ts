import type { CharacterProgress } from "@/data/characters/defaultProgress";

/** Nível único da luta amistosa, qualquer que seja o nível salvo. */
export const FRIENDLY_PVP_LEVEL = 100;

/**
 * Base de personagem NV.100 usada na luta amistosa. O `rank` de NV.100 é o
 * mesmo para os dois lados e as stats automáticas seguem `LEVEL_UP_STATS`:
 * força/resistência/espírito/tenacidade sobem 1 por nível, sorte e técnica
 * (que só crescem com pontos distribuídos) ficam no valor de partida.
 */
export const FRIENDLY_PVP_STATS: CharacterProgress["stats"] = {
  strength: 100,
  technique: 1,
  spirit: 100,
  resistance: 100,
  tenacity: 100,
  luck: 1,
  points: 0,
};
