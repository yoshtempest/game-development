import { npcPathPets } from "@/utils/paths/npc/npcPathPets";

import { raparigaCatSprite } from "./raparigaCats";
import type { RaparigaCatId } from "./raparigaCats";
import type { PetSkillDefinition } from "./types";

/**
 * Arte do botão da habilidade do pet: mostra o que a habilidade vai fazer, não
 * o rosto do pet. `skillIcon` vence quando declarado (tornado do Peru, tsunami
 * do Leviathan). A Rapariga não tem uma arte fixa — o botão mostra o gato que
 * será invocado no próximo uso (`nextCatId`, escolhido quando a recarga fica
 * pronta). Sem nenhum dos dois, cai no `default.webp`, que todo pet tem.
 */
export function getPetSkillIcon(
  definition: PetSkillDefinition,
  nextCatId: RaparigaCatId | null = null,
): string {
  if (definition.skillIcon) {
    return npcPathPets(`${definition.npcType}/${definition.skillIcon}`);
  }
  if (definition.skillEffect.kind === "summonCat" && nextCatId) {
    return raparigaCatSprite(nextCatId);
  }
  return npcPathPets(`${definition.npcType}/default.webp`);
}
