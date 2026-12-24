import { GenericAbilityButton } from "@/components/Game/Battle/Buttons/GenericAbilityButton";

type Props = {
  ready: boolean;
  remaining: number;
  /** Com a bolha no ar o botão passa a estourá-la. */
  isFloating: boolean;
  disabled?: boolean;
  onClick: () => void;
};

const BUBBLE_ACCENT = "#ff9ee0";

export function AirBubbleButton({
  ready,
  remaining,
  isFloating,
  disabled = false,
  onClick,
}: Props) {
  return (
    <GenericAbilityButton
      characterId="srGuaxinim"
      abilityId="airBubble"
      label={isFloating ? "ESTOURAR" : "BOLHA"}
      accent={BUBBLE_ACCENT}
      ready={ready}
      remaining={remaining}
      disabled={disabled}
      onClick={onClick}
    />
  );
}
