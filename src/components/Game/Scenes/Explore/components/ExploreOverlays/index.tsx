import { MountToggle } from "@/components/Game/Interactions/MountToggle";
import { InteractionPrompt } from "@/components/Game/Interactions/InteractionPrompt";
import Talking from "@/components/Game/Interactions/Talking";

type Props = {
  canMount: boolean;
  mounted: boolean;
  onToggleMount: () => void;
  dialogueOpen: boolean;
  interactionHint: string | null;
  dialogue: Dialogue | undefined;
  onDialogueSoundEnd: () => void;
};

/**
 * Overlays de interface da exploração: botão de montar (touch), dica de
 * interação e caixa de diálogo ativa.
 */
export function ExploreOverlays({
  canMount,
  mounted,
  onToggleMount,
  dialogueOpen,
  interactionHint,
  dialogue,
  onDialogueSoundEnd,
}: Props) {
  return (
    <>
      {canMount && !dialogueOpen && (
        <MountToggle mounted={mounted} onToggle={onToggleMount} />
      )}

      {interactionHint && !dialogueOpen && (
        <InteractionPrompt text={interactionHint} />
      )}

      {dialogueOpen && dialogue && (
        <Talking {...dialogue} onSoundEnd={onDialogueSoundEnd} />
      )}
    </>
  );
}
