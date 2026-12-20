import { useLatestRef } from "@/hooks/useLatestRef";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  useLocation,
  useNavigate,
  type NavigateOptions,
  type To,
} from "react-router";
import {
  BATTLE_BLIND_COUNT,
  DEFAULT_BLIND_COUNT,
  getTransitionDuration,
  isBattleRoute,
  type TransitionPhase,
} from "./transitionHelpers";
import { TransitionBlinds } from "./TransitionBlinds";

type TransitionContextType = {
  isFading: boolean;
  navigateWithFade: (to: To | number, options?: NavigateOptions) => void;
};

const TransitionContext = createContext<TransitionContextType | null>(null);

export function TransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [phase, setPhase] = useState<TransitionPhase>("idle");
  const [blindCount, setBlindCount] = useState(DEFAULT_BLIND_COUNT);

  const pendingRef = useRef<{
    to: To;
    options?: NavigateOptions;
  } | null>(null);

  const isFadingRef = useLatestRef(phase !== "idle");

  const currentPath = location.pathname + location.search + location.hash;

  const prevPathRef = useRef(currentPath);

  const isBattleTransition = blindCount === BATTLE_BLIND_COUNT;

  const transitionSteps = isBattleTransition ? DEFAULT_BLIND_COUNT : blindCount;

  const transitionDuration = getTransitionDuration(transitionSteps);

  const navigateWithFade = useCallback(
    (to: To | number, options?: NavigateOptions) => {
      if (typeof to === "number") {
        void navigate(to);
        return;
      }

      if (isFadingRef.current) return;

      // Define o número de persianas baseado na rota de destino
      setBlindCount(
        isBattleRoute(to) ? BATTLE_BLIND_COUNT : DEFAULT_BLIND_COUNT,
      );

      pendingRef.current = { to, options };
      setPhase("cover");
    },
    [navigate, isFadingRef],
  );

  // Aguarda as faixas cobrirem a tela antes de navegar.
  useEffect(() => {
    if (phase !== "cover" || !pendingRef.current) {
      return undefined;
    }

    const id = window.setTimeout(() => {
      const pending = pendingRef.current;

      if (!pending) return;

      pendingRef.current = null;
      void navigate(pending.to, pending.options);
    }, transitionDuration);

    return () => window.clearTimeout(id);
  }, [phase, navigate, transitionDuration]);

  // Quando a rota muda, começa a revelar a nova página.
  useEffect(() => {
    if (prevPathRef.current === currentPath) {
      return undefined;
    }

    prevPathRef.current = currentPath;

    if (phase !== "cover") {
      return undefined;
    }

    setPhase("reveal");

    return undefined;
  }, [currentPath, phase]);

  // Após a abertura das persianas, remove a sobreposição.
  useEffect(() => {
    if (phase !== "reveal") {
      return undefined;
    }

    const id = window.setTimeout(() => {
      setPhase("idle");
      // Reseta para o valor padrão após a transição
      setBlindCount(DEFAULT_BLIND_COUNT);
    }, transitionDuration);

    return () => window.clearTimeout(id);
  }, [phase, transitionDuration]);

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
