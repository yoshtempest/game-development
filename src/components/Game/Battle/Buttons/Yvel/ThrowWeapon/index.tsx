import { AbilityButton } from "@/components/Game/Battle/Buttons/AbilityButton";
import { playerPath } from "@/utils/paths";

type Props = {
  ready: boolean;
  remaining: number;
  disabled?: boolean;
  onClick: () => void;
};

export function ThrowWeaponButton({
  ready,
  remaining,
  disabled = false,
  onClick,
}: Props) {
  return (
    <AbilityButton
      type="standard"
      ready={ready}
      remaining={remaining}
      disabled={disabled}
      onClick={onClick}
      title="Arremessar Arma"
      image={playerPath("/yvel/inFight/habilities/throwArm/throw.webp")}
    />
  );
}
