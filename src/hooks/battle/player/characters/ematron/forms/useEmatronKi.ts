import { useMemo, useRef } from "react";
import type { RefObject } from "react";

import type { BattleManaApi } from "@/contexts/Battle/BattleManaContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import {
  getFormKiCost,
  type EmatronForms,
} from "@/gameRules/battle/characters/ematron/forms";

/**
 * A mana da batalha com o desconto do Super Saiyajin. As habilidades do
 * Ematron recebem esta ref no lugar da original e continuam cobrando o preço
 * cheio, sem cada uma conhecer a transformação.
 */
export function useEmatronKi(
  battleManaRef: RefObject<BattleManaApi | null>,
  forms: EmatronForms,
): RefObject<BattleManaApi | null> {
  const formsRef = useLatestRef(forms);
  const carryRef = useRef(0);

  return useMemo(
    () => ({
      get current() {
        const mana = battleManaRef.current;
        if (!mana) return null;
        return {
          ...mana,
          consumeMana: (amount: number) => {
            const { cost, carry } = getFormKiCost(
              amount,
              formsRef.current,
              carryRef.current,
            );
            if (!mana.consumeMana(cost)) return false;
            carryRef.current = carry;
            return true;
          },
        };
      },
    }),
    [battleManaRef, formsRef],
  );
}
