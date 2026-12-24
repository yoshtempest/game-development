import { useEffect } from "react";
import { getBlockLimit } from "@/gameRules/battle/equipment";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";
import { useEagerState } from "@/hooks/useEagerState";

export function useBlockGauge(level: number, totalArmor: number) {
  const blockLimit = getBlockLimit(level, totalArmor);
  const [blockGauge, setBlockGauge] = useEagerState(blockLimit);

  useEffect(() => {
    const interval = setGameInterval(() => {
      setBlockGauge((g) => Math.min(blockLimit, g + 1));
    }, 100);
    return () => clearGameInterval(interval);
  }, [blockLimit, setBlockGauge]);

  const resetBlockGauge = () => setBlockGauge(blockLimit);

  return { blockGauge, setBlockGauge, blockLimit, resetBlockGauge };
}
