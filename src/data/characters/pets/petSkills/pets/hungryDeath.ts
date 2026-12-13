import { PET_SKILL_COOLDOWN_MS } from "@/data/characters/pets/petSkills/constants";
import { def, withSkillIcon } from "@/data/characters/pets/petSkills/helpers";
import type { PetSkillDefinition } from "@/data/characters/pets/petSkills/types";

export const pet_hungryDeath: PetSkillDefinition = withSkillIcon(
  def(
    "pet_hungryDeath",
    "Morto de Fome",
    "hungryDeath",
    "dano",
    {
      name: "Fome Eterna",
      description: "Ataca sem nunca se saciar.",
      cooldownMs: PET_SKILL_COOLDOWN_MS,
    },
    {
      name: "Devora Tudo",
      description:
        "Teleporta na frente do inimigo com maior vida máxima, morde e o faz sangrar por 5s. O sangramento fica mais forte a cada estrela.",
      cooldownMs: PET_SKILL_COOLDOWN_MS,
    },
    {
      kind: "teleportBite",
      multiplier: 3,
      bleedMs: 5000,
      bleedTickDamage: 2,
    },
  ),
  // A mordida é o efeito da habilidade; o rosto do pet não a representa.
  "meleeAttack.webp",
);
