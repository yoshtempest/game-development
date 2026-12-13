import type {
  PetAbilityInfo,
  PetPassiveEffect,
  PetRole,
  PetSkillDefinition,
  PetSkillEffect,
} from "./types";

export function def(
  petId: string,
  name: string,
  npcType: string,
  role: PetRole,
  passive: PetAbilityInfo,
  skill: PetAbilityInfo,
  skillEffect: PetSkillEffect,
  passiveEffect?: PetPassiveEffect,
  mountable = false,
): PetSkillDefinition {
  return {
    petId,
    name,
    role,
    npcType,
    // O sprite de batalha é o próprio pet: o renderizador tenta `follow/`
    // primeiro e cai para a arte de batalha/default quando ela não existe.
    battleSprite: npcType,
    mountable,
    passive,
    passiveEffect,
    skill,
    skillEffect,
  };
}

/**
 * Declara a arte que representa a habilidade no botão sem inchar a assinatura
 * de `def` (que já recebe os dados da passiva, da skill e da montaria).
 */
export function withSkillIcon(
  definition: PetSkillDefinition,
  skillIcon: string,
): PetSkillDefinition {
  return { ...definition, skillIcon };
}

export function getPetRoleFromSkills(
  petId: string,
  skills: Record<string, PetSkillDefinition>,
): PetRole {
  return skills[petId]?.role ?? "dano";
}

export function isBattlePetFromSkills(
  petId: string,
  skills: Record<string, PetSkillDefinition>,
): boolean {
  return getPetRoleFromSkills(petId, skills) !== "montaria";
}

/**
 * Montaria de exploração: declarada por `mountable` ou pelo role legado
 * `montaria`. É a única fonte dessa decisão — `PlayerContext` (sprite montado
 * e passo duplo) e `useExplorePet` (botão/tecla R) leem daqui.
 */
export function isMountablePetFromSkills(
  petId: string,
  skills: Record<string, PetSkillDefinition>,
): boolean {
  const definition = skills[petId];
  if (!definition) return false;
  return definition.mountable === true || definition.role === "montaria";
}
