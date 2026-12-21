import { useEffect } from "react";

import { useBattleInfo } from "@/contexts/Battle/BattleInfoContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import type { NPCData } from "@/data/npc";
import type { getNpcStats } from "@/gameRules/npc/npcStats";

type Params = {
  npcType: string;
  npcLevel: number;
  npcData: NPCData;
  npcStats: ReturnType<typeof getNpcStats>;
};

/**
 * Publica no `BattleInfoContext` os dados do NPC da luta atual e limpa ao
 * desmontar. O ref evita reiniciar o efeito quando só a identidade do contexto
 * muda entre renders.
 */
export function useStageBattleInfo({
  npcType,
  npcLevel,
  npcData,
  npcStats,
}: Params): void {
  const battleInfoCtx = useBattleInfo();
  const battleInfoCtxRef = useLatestRef(battleInfoCtx);

  useEffect(() => {
    const battleInfo = battleInfoCtxRef.current;
    battleInfo?.setBattleInfo({
      npcType,
      npcLevel,
      npcClass: npcData.class,
      npcHp: npcStats.hp,
      npcDamage: npcStats.damage,
      npcArmor: npcStats.armor,
    });
    return () => {
      battleInfo?.clearBattleInfo();
    };
  }, [
    npcType,
    npcLevel,
    npcData.class,
    npcStats.hp,
    npcStats.damage,
    npcStats.armor,
    battleInfoCtxRef,
  ]);
}
