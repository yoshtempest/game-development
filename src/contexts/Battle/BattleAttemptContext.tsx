import { createContext, useContext, useMemo, useRef } from "react";
import type { ReactNode, RefObject } from "react";

type BattleAttemptContextType = {
  /** Número da tentativa: sobe a cada "tentar de novo" e a cada round. */
  attemptRef: RefObject<number>;
  startNewAttempt: () => void;
};

const BattleAttemptContext = createContext<BattleAttemptContextType>({
  attemptRef: { current: 0 },
  startNewAttempt: () => {},
});

/**
 * Tentar de novo não remonta a cena, então o que mora em ref sobrevive de uma
 * luta para a outra. As recargas comparam este número para saber que começou
 * uma batalha nova (issue #601).
 */
export function BattleAttemptProvider({ children }: { children: ReactNode }) {
  const attemptRef = useRef(0);
  const value = useMemo(
    () => ({
      attemptRef,
      startNewAttempt: () => {
        attemptRef.current += 1;
      },
    }),
    [],
  );
  return (
    <BattleAttemptContext.Provider value={value}>
      {children}
    </BattleAttemptContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useBattleAttempt() {
  return useContext(BattleAttemptContext);
}
