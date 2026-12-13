import { PET_SKILL_COOLDOWN_MS } from "@/data/characters/pets/petSkills/constants";
import { def, withSkillIcon } from "@/data/characters/pets/petSkills/helpers";
import type { PetSkillDefinition } from "@/data/characters/pets/petSkills/types";

export const pet_vulture: PetSkillDefinition = withSkillIcon(
  def(
    "pet_vulture",
    "Zeca Urubu",
    "zecaUrubu",
    "dano",
    {
      name: "Voo de Bicada",
      description: "Ataca com bicadas em voo.",
      cooldownMs: PET_SKILL_COOLDOWN_MS,
    },
    {
      name: "Mergulho Abutre",
      description: "Causa dano triplo ao inimigo.",
      cooldownMs: PET_SKILL_COOLDOWN_MS,
    },
    { kind: "damage", multiplier: 3 },
  ),
  // O mergulho é o efeito da habilidade; o voo de apoio não o representa.
  "dashToCatch.webp",
);
