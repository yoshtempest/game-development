import { MountToggle } from "@/components/Game/Interactions/MountToggle";
import { ControlsHint } from "@/components/Game/Interactions/ControlsHint";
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
  playerX: number;
  playerY: number;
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
  playerX,
  playerY,
}: Props) {
  return (
    <>
      {canMount && !dialogueOpen && (
        <MountToggle mounted={mounted} onToggle={onToggleMount} />
      )}

      {!dialogueOpen && <ControlsHint gridX={playerX} gridY={playerY} />}

      {interactionHint && !dialogueOpen && (
        <InteractionPrompt text={interactionHint} />
      )}

      {dialogueOpen && dialogue && (
        <Talking {...dialogue} onSoundEnd={onDialogueSoundEnd} />
      )}
    </>
  );
}
