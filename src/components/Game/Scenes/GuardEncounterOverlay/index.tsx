import { ChoiceBox } from "@/components/Game/Interactions/ChoiceBox";
import Talking from "@/components/Game/Interactions/Talking";
import type { GuardEncounterResult } from "@/hooks/scene/guardEncounter/useGuardEncounter";

type Props = {
  encounter: Pick<GuardEncounterResult, "activeLine" | "onNextLine" | "choice">;
};

export function GuardEncounterOverlay({ encounter }: Props) {
  return (
    <>
      {encounter.activeLine && (
        <Talking
          name={encounter.activeLine.name}
          message={encounter.activeLine.message}
          src={encounter.activeLine.src}
          onNext={encounter.onNextLine}
        />
      )}

      {encounter.choice && (
        <ChoiceBox
          prompt={encounter.choice.prompt}
          options={[...encounter.choice.options]}
          onSelect={encounter.choice.onSelect}
        />
      )}
    </>
  );
}
