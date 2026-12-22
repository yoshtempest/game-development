import { getPetSkillDefinition } from "@/data/characters/pets/petSkills";
import { petNpcType } from "@/utils/character/petVisuals";

export type ExplorePet = {
  /** Pasta do sprite do pet (`public/assets/npcs/pets/<npcType>/`). */
  npcType: string;
  /** Estrelas do pet equipado (1..5), para o mesmo brilho do menu de pets. */
  stars: number;
};

/**
 * Visual de exploração do pet equipado. Única fonte para a cena local e para o
 * que é anunciado aos outros jogadores da sala: os dois lados precisam
 * desenhar o mesmo pet.
 */
export function resolveExplorePet(
  equippedPet: { id: string; enhance: number } | null | undefined,
): ExplorePet | null {
  if (equippedPet == null) return null;
  return {
    npcType:
      getPetSkillDefinition(equippedPet.id)?.npcType ??
      petNpcType({ id: equippedPet.id }),
    stars: equippedPet.enhance + 1,
  };
}
