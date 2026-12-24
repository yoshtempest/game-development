/** O que a luta registrou do jogador, para premiar quem joga bem. */
export type BattleFeats = {
  hitsTaken: number;
  parries: number;
};

export type SkillBonus = {
  label: string;
  /** Fração a mais de XP. */
  ratio: number;
};

const PARRY_GOAL = 3;

export function createBattleFeats(): BattleFeats {
  return { hitsTaken: 0, parries: 0 };
}

/** Só o maior bônus vale: aparar tudo e não ser tocado já é o mesmo feito. */
export function getSkillBonus(feats: BattleFeats): SkillBonus | null {
  if (feats.hitsTaken === 0) return { label: "Sem levar golpe", ratio: 0.5 };
  if (feats.parries >= PARRY_GOAL) {
    return { label: `${feats.parries} parries`, ratio: 0.25 };
  }
  return null;
}
