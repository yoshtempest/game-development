import type { ReactNode } from "react";
import { BattleInfoProvider } from "@/contexts/Battle/BattleInfoContext";
import { BattleManaProvider } from "@/contexts/Battle/BattleManaContext";
import { BattleHealthProvider } from "@/contexts/Battle/BattleHealthContext";

export function BattleProviders({
  children,
  pvpFriendly = false,
}: {
  children: ReactNode;
  pvpFriendly?: boolean;
}) {
  return (
    <BattleInfoProvider>
      <BattleManaProvider pvpFriendly={pvpFriendly}>
        <BattleHealthProvider>{children}</BattleHealthProvider>
      </BattleManaProvider>
    </BattleInfoProvider>
  );
}
