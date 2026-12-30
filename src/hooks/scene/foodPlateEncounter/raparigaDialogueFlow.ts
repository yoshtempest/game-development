import { npcPath } from "@/utils/paths";
import { raparigaAdoptionCutscene } from "@/data/dialogues/cafeteria/raparigaAdoption";
import { raparigaDialogue } from "@/data/dialogues/cafeteria/rapariga";
import type { DialogueSystem } from "@/utils/types/sceneHooks";
import type { CharacterId } from "@/data/characters/list";

type StartDialogueParams = {
  dialogueSystem: DialogueSystem;
  dialogueSystemRef: { current: DialogueSystem | null };
  character: CharacterId;
  shouldUnlockRef: { current: boolean };
  clearStateTimer: () => void;
  setRaparigaState: (state: "talking") => void;
  setShowChoiceBox: (show: boolean) => void;
  isOwned: (character: CharacterId, id: "pet_rapariga") => boolean;
  getEquippedInfo: (
    character: CharacterId,
    slot: "pet",
  ) => { id: string } | null | undefined;
  addDrop: (character: CharacterId, id: "pet_rapariga") => void;
  leaveRapariga: () => void;
  onAdoptionStart?: () => void;
};

/**
 * Monta as falas do encontro: o índice 2 abre a caixa de escolha e segura o
 * diálogo (`onConfirm` retorna false).
 */
export function buildRaparigaEncounterDialogues(
  openChoiceBox: () => void,
) {
  return raparigaDialogue.map((line, idx) => {
    if (idx === 2) {
      return {
        ...line,
        onConfirm: () => {
          openChoiceBox();
          return false;
        },
      };
    }
    return line;
  });
}

/**
 * Inicia a conversa no prato: se o jogador der o segundo prato e ainda não
 * tiver o pet, emenda a cutscene de adoção antes do `addDrop`, para o modal de
 * unlock não cobrir a cena.
 */
export function startRaparigaEncounterDialogue({
  dialogueSystem,
  dialogueSystemRef,
  character,
  shouldUnlockRef,
  clearStateTimer,
  setRaparigaState,
  setShowChoiceBox,
  isOwned,
  getEquippedInfo,
  addDrop,
  leaveRapariga,
  onAdoptionStart,
}: StartDialogueParams): void {
  clearStateTimer();
  setRaparigaState("talking");
  shouldUnlockRef.current = false;
  dialogueSystemRef.current = dialogueSystem;

  const dialogues = buildRaparigaEncounterDialogues(() =>
    setShowChoiceBox(true),
  );

  const alreadyOwned =
    isOwned(character, "pet_rapariga") ||
    getEquippedInfo(character, "pet")?.id === "pet_rapariga";

  dialogueSystem.start(dialogues, () => {
    if (!shouldUnlockRef.current) {
      leaveRapariga();
      return;
    }
    if (alreadyOwned) {
      addDrop(character, "pet_rapariga");
      leaveRapariga();
      return;
    }
    onAdoptionStart?.();
    dialogueSystem.start(raparigaAdoptionCutscene, () => {
      addDrop(character, "pet_rapariga");
      leaveRapariga();
    });
  });
}

/** Sprite de "good" usado quando a Rapariga chega ao prato. */
export function raparigaGoodSprite(): string {
  return npcPath("/rapariga/good.webp");
}
