import { CHARACTERS } from "@/data/options/characters";
import { CHAR_UNLOCK_FLAGS } from "@/data/flags/charUnlockFlags";
import type { CharacterOption } from "@/utils/types/player/character";

type UnlockState = {
  hasFlag: (flag: FlagId) => boolean;
  progress: Partial<Record<CharacterId, { level: number; xp: number }>>;
};

/**
 * Personagem aberto desde o início, desbloqueado na história ou já jogado neste
 * save: quem usava o Babidi antes da missão dele existir não o perde.
 */
function isUnlocked(
  { image, selectable }: CharacterOption,
  { hasFlag, progress }: UnlockState,
): boolean {
  const flag = CHAR_UNLOCK_FLAGS[image];
  const played = progress[image];
  return (
    selectable ||
    (flag !== undefined && hasFlag(flag)) ||
    (played !== undefined && (played.level > 1 || played.xp > 0))
  );
}

/** Todos os personagens, com `selectable` já valendo para este save. */
export function getCharacterOptions(state: UnlockState): CharacterOption[] {
  return CHARACTERS.map((option) => ({
    ...option,
    selectable: isUnlocked(option, state),
  }));
}

export function getSelectableCharacters(state: UnlockState): CharacterOption[] {
  return getCharacterOptions(state).filter(({ selectable }) => selectable);
}
