import type { ReactNode } from "react";
import { BattleInfoProvider } from "@/contexts/Battle/BattleInfoContext";
import { BattleManaProvider } from "@/contexts/Battle/BattleManaContext";
import { BattleHealthProvider } from "@/contexts/Battle/BattleHealthContext";

export function BattleProviders({ children }: { children: ReactNode }) {
  return (
    <BattleInfoProvider>
      <BattleManaProvider>
        <BattleHealthProvider>{children}</BattleHealthProvider>
      </BattleManaProvider>
    </BattleInfoProvider>
  );
}
