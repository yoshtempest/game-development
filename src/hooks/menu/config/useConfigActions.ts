import { useCallback } from "react";

import { useLatestRef } from "@/hooks/useLatestRef";
import type { UseConfigActionsParams } from "./configActionsTypes";
import {
  confirmBattleTab,
  confirmContentTab,
  confirmGeneralTab,
} from "./configTabHandlers";

export function useConfigActions(params: UseConfigActionsParams) {
  const paramsRef = useLatestRef(params);

  /**
   * Executa a ação de uma célula pelos índices recebidos. O teclado passa os
   * refs; o clique/toque passa o alvo direto, sem esperar o próximo render.
   * Os handlers por aba ficam em `configTabHandlers.ts`.
   */
  const confirmAt = useCallback(
    (col: number, idx: number): boolean => {
      const p = paramsRef.current;
      if (p.screenRef.current !== "menu") return true;

      p.playSelectRef.current();
      confirmGeneralTab(p, col, idx);
      confirmBattleTab(p, idx);
      confirmContentTab(p, idx);
      p.onConfirmRef.current?.();

      return true;
    },
    [paramsRef],
  );

  const handleConfirm = useCallback((): boolean => {
    const p = paramsRef.current;
    if (p.screenRef.current !== "menu") return true;
    if (p.isOnTabRef.current) return true;
    return confirmAt(p.selectedColumnRef.current, p.selectedIndexRef.current);
  }, [confirmAt, paramsRef]);

  const handleCancel = useCallback((): boolean => {
    const p = paramsRef.current;
    if (p.modeRef.current === "battle") return true;
    p.playCloseRef.current();
    if (p.screenRef.current === "tutorial") {
      p.setScreen("menu");
      return true;
    }

    return false;
  }, [paramsRef]);

  return { handleConfirm, handleCancel, confirmAt };
}
