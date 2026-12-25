import { GenericAbilityButton } from "@/components/Game/Battle/Buttons/GenericAbilityButton";

type Props = {
  ready: boolean;
  remaining: number;
  disabled?: boolean;
  onClick: () => void;
};

const STRAY_CAT_ACCENT = "#8fe9ff";

export function StrayCatButton({
  ready,
  remaining,
  disabled = false,
  onClick,
}: Props) {
  return (
    <GenericAbilityButton
      characterId="srGuaxinim"
      abilityId="strayCat"
      label="STRAY CAT"
      accent={STRAY_CAT_ACCENT}
      ready={ready}
      remaining={remaining}
      disabled={disabled}
      onClick={onClick}
    />
  );
}
