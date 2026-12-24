import { useState } from "react";

import { usePetProgress } from "@/contexts/Progress/PetProgressContext";

import { getLocalDateKey } from "@/gameRules/pets/affinity";
import { getNextPetTalk } from "@/gameRules/pets/talk";
import type { PetAffinityEntry } from "@/data/characters/pets/petAffinity";
import type { PetTalk, PetTalkOption } from "@/data/dialogues/petTalks";

type Params = {
  petId: string;
  affinity: PetAffinityEntry;
  /** O pet já falou o limite do dia. */
  onTired: () => void;
};

export type OpenPetTalk = {
  talk: PetTalk;
  /** Resposta escolhida; `null` enquanto o jogador decide. */
  answer: PetTalkOption | null;
};

/**
 * Conversa aberta com o pet (issue #418): a pergunta, depois a resposta dele à
 * opção escolhida. A estrela muda na escolha, não ao fechar: sair no meio da
 * réplica não desfaz o que foi dito.
 */
export function usePetTalk({ petId, affinity, onTired }: Params) {
  const { talkToPet } = usePetProgress();
  const [talk, setTalk] = useState<OpenPetTalk | null>(null);

  function openTalk() {
    const next = getNextPetTalk(petId, affinity, getLocalDateKey());
    if (next) setTalk({ talk: next, answer: null });
    else onTired();
  }

  function answerTalk(index: number) {
    const answer = talk?.talk.options[index];
    if (!talk || !answer) return;
    setTalk({ ...talk, answer });
    talkToPet(petId, answer.affinity);
  }

  return { talk, openTalk, answerTalk, closeTalk: () => setTalk(null) };
}
