import type { ElementType } from "@/utils/types/battle/element";
import type {
  TitleBonusMap,
  TitleDef,
  TitleProgress,
  TitlesData,
} from "@/utils/types/player/titles";
import type { TitleId } from "@/data/titles";
import { TITLES, TITLE_IDS, getTitleById } from "@/data/titles";
import { getNpcElementTypes } from "@/data/types/npcElementTypes";

export const ELEMENT_LEVEL_BONUS = [0, 1, 2, 3, 5, 10] as const;

export const DEFAULT_TITLE_PROGRESS: TitleProgress = { current: 0, level: 0 };

/**
 * Avança todos os títulos de uma condição. O `matchFn` filtra condições com
 * parâmetro (ex.: prefixo de NPC) sem duplicar a máquina de progresso.
 */
export function incrementTitles(
  prev: TitlesData,
  conditionType: string,
  amount: number,
  matchFn?: (def: TitleDef) => boolean,
): TitlesData {
  const nextProgress = { ...prev.progress };
  let changed = false;

  for (const titleId of TITLE_IDS) {
    const def = TITLES[titleId];
    if (def.condition.type !== conditionType) continue;
    if (matchFn && !matchFn(def)) continue;

    const prog = nextProgress[titleId] ?? DEFAULT_TITLE_PROGRESS;
    if (prog.level >= def.levels.length) continue;

    const nextCurrent = prog.current + amount;
    const nextLevelTarget = def.levels[prog.level]?.count ?? Infinity;
    const nextLevel =
      nextCurrent >= nextLevelTarget ? prog.level + 1 : prog.level;

    nextProgress[titleId] = { current: nextCurrent, level: nextLevel };
    changed = true;
  }

  if (!changed) return prev;
  return { ...prev, progress: nextProgress };
}

export type BonusMaps = {
  byElement: Map<ElementType, number>;
  petDrop: number;
  alfaSpawn: number;
};

/** Pré-calcula os bônus agregados para não percorrer os títulos a cada hit. */
export function computeBonusMaps(progress: TitlesData["progress"]): BonusMaps {
  const byElement = new Map<ElementType, number>();
  let petDrop = 0;
  let alfaSpawn = 0;
  for (const titleId of TITLE_IDS) {
    const def = TITLES[titleId];
    const prog = progress[titleId];
    if (!prog || prog.level === 0) continue;
    const levelBonus = ELEMENT_LEVEL_BONUS[prog.level] ?? 0;
    if (def.condition.type === "killElement") {
      const current = byElement.get(def.condition.element) ?? 0;
      byElement.set(def.condition.element, current + levelBonus);
    } else if (def.condition.type === "petDrop") {
      petDrop += levelBonus;
    } else if (def.condition.type === "killAlfa") {
      alfaSpawn += levelBonus;
    }
  }
  return { byElement, petDrop, alfaSpawn };
}

/** Bônus do título equipado no nível atual (zerado quando nada está equipado). */
export function getEquippedBonus(
  equippedId: TitleId | null,
  progress: TitlesData["progress"],
): TitleBonusMap {
  const bonus: TitleBonusMap = {
    damage: 0,
    hp: 0,
    strength: 0,
    technique: 0,
    spirit: 0,
    cooldownReduction: 0,
    shield: 0,
    armor: 0,
    enemyMissChance: 0,
    percentAllStats: 0,
  };
  if (!equippedId) return bonus;

  const title = getTitleById(equippedId);
  if (!title) return bonus;

  const titleProgress = progress[equippedId];
  if (!titleProgress || titleProgress.level === 0) return bonus;

  const levelIndex = titleProgress.level - 1;
  const levelDef = title.levels[levelIndex];
  if (!levelDef) return bonus;

  for (const b of levelDef.bonus) {
    if (b.stat in bonus) {
      bonus[b.stat] += b.value;
    }
  }

  return bonus;
}

function shouldIncrementForKill(
  def: TitleDef,
  npcType: string,
  npcClass: string,
  elements: readonly ElementType[],
): boolean {
  if (def.condition.type === "killNpcType") {
    return npcType.startsWith(def.condition.npcTypePrefix);
  }
  if (def.condition.type === "killNpcClass") {
    return npcClass === def.condition.npcClass;
  }
  if (def.condition.type === "killTotal") return true;
  if (def.condition.type === "consecutiveWins") return true;
  if (def.condition.type === "killElement") {
    return elements.includes(def.condition.element);
  }
  return false;
}

/** Updater puro do contador de kill, incluindo o "todos os elementos". */
export function applyKillIncrement(
  prev: TitlesData,
  npcType: string,
  npcClass: string,
): TitlesData {
  const nextProgress = { ...prev.progress };
  let changed = false;

  const elements = getNpcElementTypes(npcType);

  for (const titleId of TITLE_IDS) {
    const def = TITLES[titleId];
    const prog = nextProgress[titleId] ?? DEFAULT_TITLE_PROGRESS;
    let shouldIncrement = false;

    if (shouldIncrementForKill(def, npcType, npcClass, elements)) {
      shouldIncrement = true;
    }

    if (shouldIncrement && prog.level < def.levels.length) {
      const nextCurrent = prog.current + 1;
      const nextLevelTarget = def.levels[prog.level]?.count ?? Infinity;
      const nextLevel =
        nextCurrent >= nextLevelTarget ? prog.level + 1 : prog.level;
      nextProgress[titleId] = {
        current: nextCurrent,
        level: nextLevel,
      };
      changed = true;
    }
  }

  const allElementsCount = new Set<ElementType>();
  for (const titleId of TITLE_IDS) {
    const def = TITLES[titleId];
    if (
      def.condition.type === "killElement" &&
      (nextProgress[titleId]?.current ?? 0) > 0
    ) {
      allElementsCount.add(def.condition.element);
    }
  }
  for (const titleId of TITLE_IDS) {
    const def = TITLES[titleId];
    if (def.condition.type !== "killAllElements") continue;
    const prog = nextProgress[titleId] ?? DEFAULT_TITLE_PROGRESS;
    if (prog.level >= def.levels.length) continue;
    const nextCurrent = allElementsCount.size;
    const nextLevelTarget = def.levels[prog.level]?.count ?? Infinity;
    const nextLevel =
      nextCurrent >= nextLevelTarget ? prog.level + 1 : prog.level;
    if (nextCurrent !== prog.current || nextLevel !== prog.level) {
      nextProgress[titleId] = { current: nextCurrent, level: nextLevel };
      changed = true;
    }
  }

  if (!changed) return prev;

  return {
    ...prev,
    totalKills: prev.totalKills + 1,
    progress: nextProgress,
  };
}

/** Updater puro da derrota: zera 10 vitórias consecutivas por título. */
export function applyDefeat(prev: TitlesData): TitlesData {
  const nextProgress = { ...prev.progress };
  let changed = false;

  for (const titleId of TITLE_IDS) {
    const def = TITLES[titleId];
    if (def.condition.type !== "consecutiveWins") continue;

    const prog = nextProgress[titleId] ?? DEFAULT_TITLE_PROGRESS;
    const nextCurrent = Math.max(0, prog.current - 10);

    if (nextCurrent === prog.current) continue;

    const nextLevelTarget = def.levels[prog.level]?.count ?? Infinity;
    const nextLevel =
      nextCurrent >= nextLevelTarget ? prog.level + 1 : prog.level;

    nextProgress[titleId] = {
      current: nextCurrent,
      level: nextLevel,
    };
    changed = true;
  }

  if (!changed) return prev;
  return { ...prev, progress: nextProgress };
}
