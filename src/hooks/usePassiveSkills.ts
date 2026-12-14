import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { getSkillTree } from "@/data/passiveSkills";
import { hasRequiredLevel } from "@/gameRules/player/abilityUnlock";
import type { PassiveSkillId } from "@/utils/types/player/passiveSkills";

export function usePassiveSkills(characterId: CharacterId, isPvp = false) {
  const { progress } = useCharacterProgress();
  const level = progress[characterId]?.level ?? 1;
  const tree = getSkillTree(characterId);

  function isSkillUnlocked(skillId: PassiveSkillId): boolean {
    const skill = tree.skills.find((s) => s.id === skillId);
    return skill
      ? hasRequiredLevel(level, skill.levelRequired, isPvp)
      : false;
  }

  function getSkillProgress(skillId: PassiveSkillId) {
    const skill = tree.skills.find((s) => s.id === skillId);
    if (!skill) return { skill: null, unlocked: false, level, required: 0 };
    return {
      skill,
      unlocked: hasRequiredLevel(level, skill.levelRequired, isPvp),
      level,
      required: skill.levelRequired,
    };
  }

  return {
    isSkillUnlocked,
    getSkillProgress,
    tree,
    level,
    skills: tree.skills,
  };
}
