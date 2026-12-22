import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import type { NavigateOptions, To } from "react-router";

import { TransitionBlinds } from "./TransitionBlinds";
import { useTransitionController } from "./useTransitionController";

type TransitionContextType = {
  isFading: boolean;
  navigateWithFade: (to: To | number, options?: NavigateOptions) => void;
};

const TransitionContext = createContext<TransitionContextType | null>(null);

export function TransitionProvider({ children }: { children: ReactNode }) {
  const {
    phase,
    blindCount,
    isBattleTransition,
    transitionDuration,
    navigateWithFade,
  } = useTransitionController();

  const value = useMemo(
    () => ({
      isFading: phase !== "idle",
      navigateWithFade,
    }),
    [phase, navigateWithFade],
  );

  return (
    <TransitionContext.Provider value={value}>
      {children}

      <TransitionBlinds
        phase={phase}
        blindCount={blindCount}
        isBattleTransition={isBattleTransition}
        transitionDuration={transitionDuration}
      />
    </TransitionContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTransitionCtx() {
  const ctx = useContext(TransitionContext);

  if (!ctx) {
    throw new Error("useTransitionCtx precisa do TransitionProvider");
  }

  return ctx;
}
