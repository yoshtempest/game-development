import { useEffect } from "react";
import { getNpcDisplayName } from "@/data/npc/displayNames";
import { getNpcOutroLine } from "@/data/battle/outro";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useTypewriter } from "@/hooks/interaction/useTypewriter";
import { useSettings } from "@/hooks/settings/useSetting";
import { useGameControls } from "@/contexts/GameControlsContext";
import { useBattleOutroNpcSound } from "@/hooks/battle/modals/useOutroSound";
import type { BattleOutroResult } from "@/utils/types/battle/outro";
import { NpcOutroPortrait } from "./Portrait";

type Props = {
  npcType: string;
  /** Resultado do ponto de vista do próprio NPC (inverso do player). */
  result: BattleOutroResult;
  isAlfa?: boolean;
  onNext?: () => void;
};

/**
 * Fase de outro do NPC, antes da fase do player (#635).
 *
 * Mostra o retrato e a fala do NPC sozinho — a mesma estrutura do `BattleOutro`
 * do player (typewriter + clique/L para avançar), mas com o resultado invertido
 * e a voz do NPC. Assim as duas apresentações não disparam no mesmo frame: o
 * NPC vence/perde primeiro, o player responde depois.
 */
export function BattleNpcOutro({
  npcType,
  result,
  isAlfa = false,
  onNext,
}: Props) {
  const title = getNpcDisplayName(npcType, isAlfa);
  const message = getNpcOutroLine(npcType, result, isAlfa);

  useBattleOutroNpcSound(npcType, result);

  const { dialogueSpeedMs } = useSettings();
  const { displayedText, isComplete, skip } = useTypewriter(
    message,
    dialogueSpeedMs,
  );
  const { pushControls } = useGameControls();

  const isCompleteRef = useLatestRef(isComplete);
  const skipRef = useLatestRef(skip);
  const onNextRef = useLatestRef(onNext);

  /** Avança: completa o texto ou, se já completo, segue para o player. */
  const handleAdvance = () => {
    if (!isCompleteRef.current) {
      skipRef.current();
      return;
    }
    onNextRef.current?.();
  };
  const handleAdvanceRef = useLatestRef(handleAdvance);

  useEffect(() => {
    const remove = pushControls({
      onUp: () => true,
      onDown: () => true,
      onLeft: () => true,
      onRight: () => true,
      onConfirm: () => {
        handleAdvanceRef.current();
        return true;
      },
    });
    return remove;
  }, [pushControls, handleAdvanceRef]);

  return (
    <div className="overlay">
      <div className="talkingContainer" onClick={handleAdvance}>
        <div className="talking">
          <h1>{title}</h1>
          <h2>{displayedText}</h2>
        </div>
        <NpcOutroPortrait npcType={npcType} result={result} alt={title} />
      </div>
    </div>
  );
}
