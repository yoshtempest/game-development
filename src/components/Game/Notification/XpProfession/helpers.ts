import { PROFESSIONS } from "@/data/professions";
import {
  DEFAULT_PROFESSION_PROFICIENCY,
  getProfessionXPToNextLevel,
} from "@/gameRules/professions/proficiency";
import type {
  CharacterProficiencies,
  ProfessionId,
  ProfessionProficiency,
} from "@/utils/types/player/profession";

export type Segment = {
  from: number;
  to: number;
  duration: number;
  level: number;
};

export const HIDE_DELAY = 1800;

export function getProfessionName(professionId: ProfessionId) {
  return PROFESSIONS.find((p) => p.id === professionId)?.name ?? professionId;
}

export type ProfessionChange = {
  id: ProfessionId;
  before: ProfessionProficiency;
  after: ProfessionProficiency;
};

/**
 * A notificação mostra só a última profissão alterada no tick: varios ganhos
 * no mesmo frame entrariam na mesma animação e perderiam a leitura.
 */
export function findChangedProfession(
  prev: CharacterProficiencies,
  current: CharacterProficiencies,
): ProfessionChange | null {
  let changed: ProfessionChange | null = null;

  for (const [id, value] of Object.entries(current)) {
    if (!value) continue;
    const before = prev[id as ProfessionId];
    if (!before || before.xp !== value.xp || before.level !== value.level) {
      changed = {
        id: id as ProfessionId,
        before: before ?? DEFAULT_PROFESSION_PROFICIENCY,
        after: value,
      };
    }
  }

  return changed;
}

/** Cada nível ganho vira um segmento: enche, zera e sobe até o XP atual. */
export function buildSegments(change: ProfessionChange): Segment[] {
  const segments: Segment[] = [];
  const oldXP = change.before.xp;
  const oldLevel = change.before.level;
  const newXP = change.after.xp;
  const newLevel = change.after.level;
  const levelsGained = newLevel - oldLevel;

  if (levelsGained === 0) {
    const xpNeeded = getProfessionXPToNextLevel(oldLevel);
    segments.push({
      from: xpNeeded > 0 ? (oldXP / xpNeeded) * 100 : 0,
      to: xpNeeded > 0 ? (newXP / xpNeeded) * 100 : 0,
      duration: 1500,
      level: newLevel,
    });
  } else {
    const firstXpNeeded = getProfessionXPToNextLevel(oldLevel);
    segments.push({
      from: firstXpNeeded > 0 ? (oldXP / firstXpNeeded) * 100 : 0,
      to: 100,
      duration: 800,
      level: oldLevel,
    });

    for (let i = 1; i < levelsGained; i++) {
      segments.push({
        from: 0,
        to: 100,
        duration: 400,
        level: oldLevel + i,
      });
    }

    const lastXpNeeded = getProfessionXPToNextLevel(newLevel);
    segments.push({
      from: 0,
      to: lastXpNeeded > 0 ? (newXP / lastXpNeeded) * 100 : 0,
      duration: 800,
      level: newLevel,
    });
  }

  return segments;
}
