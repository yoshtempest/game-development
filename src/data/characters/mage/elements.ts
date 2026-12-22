import type { ElementType } from "@/utils/types/battle/element";
import { ELEMENT_GRADIENTS } from "@/data/types/elementGradients";

/** Personagens que lutam com magia elemental (issue #715). */
export const MAGE_CHARACTERS = ["camyKaze", "levi"] as const;

export type MageCharacter = (typeof MAGE_CHARACTERS)[number];

export function isMageCharacter(
  character: CharacterId,
): character is MageCharacter {
  return (MAGE_CHARACTERS as readonly CharacterId[]).includes(character);
}

/**
 * Elementos que os magos dominam, na ordem do seletor (issue #724).
 *
 * "Raikou" da issue é o `Electricus` da tabela elemental: só o nome exibido
 * muda, para o jogo não ganhar um segundo elemento elétrico.
 */
export const MAGE_ELEMENTS = [
  "Pyrus",
  "Aquos",
  "Electricus",
  "Darkus",
  "Subterra",
  "Ventus",
  "Cryo",
  "Haos",
  "Natura",
] as const satisfies readonly ElementType[];

export type MageElement = (typeof MAGE_ELEMENTS)[number];

export const MAGE_ELEMENT_LABELS: Record<MageElement, string> = {
  Pyrus: "Pyrus",
  Aquos: "Aquos",
  Electricus: "Raikou",
  Darkus: "Darkus",
  Subterra: "Subterra",
  Ventus: "Ventus",
  Cryo: "Cryo",
  Haos: "Haos",
  Natura: "Natura",
};

/** O exemplo da issue #725 funde três elementos; mais que isso fica ilegível. */
export const MAX_MAGE_ELEMENTS = 3;

export const DEFAULT_MAGE_ELEMENTS: readonly MageElement[] = ["Pyrus"];

/** Fundo com as cores de todos os elementos escolhidos, na ordem da escolha. */
export function getMageGradient(elements: readonly MageElement[]): string {
  const colors = elements.flatMap((element) =>
    ELEMENT_GRADIENTS[element].slice(0, elements.length > 1 ? 1 : 2),
  );
  return `linear-gradient(135deg, ${colors.join(", ")})`;
}

/** Quanto cada elemento além do primeiro encarece a magia (issue #725). */
const FUSION_COST_STEP = 0.75;

/** Fusão de 2 elementos custa 1,75x a mana; de 3, 2,5x. */
export function getFusionCostMultiplier(elementCount: number): number {
  return 1 + FUSION_COST_STEP * Math.max(0, elementCount - 1);
}
