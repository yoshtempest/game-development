import { AbilityButton } from "@/components/Game/Battle/Buttons/AbilityButton";
import { playerPathSrGuaxinimHabilities } from "@/utils/paths";

type Props = {
  ready: boolean;
  remaining: number;
  disabled?: boolean;
  onClick: () => void;
};

export function BombKartButton({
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
      image={playerPathSrGuaxinimHabilities("kart/kart.webp")}
    />
  );
}
