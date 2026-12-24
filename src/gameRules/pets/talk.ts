import {
  PET_AFFINITY_TALKS_PER_DAY,
  type PetAffinityEntry,
} from "@/data/characters/pets/petAffinity";
import { PET_TALKS, type PetTalk } from "@/data/dialogues/petTalks";
import { clampPetAffinity } from "@/gameRules/pets/affinity";

/** Cada pet começa num assunto diferente; a soma das letras já espalha bem. */
function startOffset(petId: string): number {
  let sum = 0;
  for (const letter of petId) sum += letter.charCodeAt(0);
  return sum;
}

function talksToday(entry: PetAffinityEntry, today: string): number {
  return entry.lastTalkDate === today ? entry.talksToday : 0;
}

/**
 * Próxima conversa do pet, ou `null` se ele já falou o bastante hoje. O
 * assunto só volta depois de todos os outros.
 */
export function getNextPetTalk(
  petId: string,
  entry: PetAffinityEntry,
  today: string,
): PetTalk | null {
  if (talksToday(entry, today) >= PET_AFFINITY_TALKS_PER_DAY) return null;
  const index = (startOffset(petId) + entry.talksDone) % PET_TALKS.length;
  return PET_TALKS[index] ?? null;
}

/** Fecha a conversa: anda a fila e soma ou tira uma estrela. */
export function applyPetTalk(
  entry: PetAffinityEntry,
  affinity: 1 | -1,
  today: string,
): PetAffinityEntry {
  return {
    ...entry,
    value: clampPetAffinity(entry.value + affinity),
    lastTalkDate: today,
    talksToday: talksToday(entry, today) + 1,
    talksDone: entry.talksDone + 1,
  };
}
