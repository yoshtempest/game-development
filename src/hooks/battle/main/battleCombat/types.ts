import type { RefObject } from "react";
import type { BattleCombatProps } from "@/hooks/battle/main/battleCore/types";
import type { useBattleCore } from "@/hooks/battle/main/battleCore/useBattleCore";
import type { useBattleDamage } from "@/hooks/battle/main/battleDamage/useBattleDamage";
import type { useBattleEntities } from "@/hooks/battle/main/battleEntities/useBattleEntities";
import type { useBattleCombatActions } from "@/hooks/battle/main/battleCombatActions/useBattleCombatActions";
import type { useSpecialIntro } from "@/hooks/battle/modals/specialIntro/useSpecialIntro";

export type { BattleCombatProps };

export type BattleCoreResult = ReturnType<typeof useBattleCore>;
export type BattleDamageResult = ReturnType<typeof useBattleDamage>;
export type BattleEntitiesResult = ReturnType<typeof useBattleEntities>;
export type BattleCombatActionsResult = ReturnType<
  typeof useBattleCombatActions
>;
export type SpecialIntroResult = ReturnType<typeof useSpecialIntro>;

export type MutableRef<T> = RefObject<T> & { current: T };
