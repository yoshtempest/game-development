import type { PetSkillDefinition } from "@/data/characters/pets/petSkills";
import type { PetSkillRunDeps } from "@/gameRules/battle/petSkill/types";
import { runTsunami } from "@/gameRules/battle/petSkill/leviathan/tsunamiHabilitie";
import { runDamageEffect } from "./effects/damage";
import { runSupportEffect } from "./effects/support";

/** Executa a skill do pet; cada grupo delega ao módulo daquele domínio. */
export function runPetSkill(
  def: PetSkillDefinition,
  deps: PetSkillRunDeps,
): void {
  const effect = def.skillEffect;
  switch (effect.kind) {
    case "damage":
    case "jumpAttack":
    case "teleportBite":
      runDamageEffect(def, effect, deps);
      break;
    case "tsunami":
      runTsunami(def, effect, deps);
      break;
    case "blindTornado":
    case "summon":
    case "summonCat":
    case "shield":
    case "heal":
    case "healPercent":
      runSupportEffect(def, effect, deps);
      break;
  }
  deps.playSound(effect.kind === "teleportBite" ? "hungryDeath" : "summon");
}
