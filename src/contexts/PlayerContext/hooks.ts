import { useContext, useMemo } from "react";

import {
  type PlayerContextType,
  PlayerActionsContext,
  PlayerStateContext,
} from "./types";

export function usePlayerState() {
  const ctx = useContext(PlayerStateContext);
  if (!ctx) throw new Error("usePlayerState precisa do PlayerProvider");
  return ctx;
}

export function usePlayerActions() {
  const ctx = useContext(PlayerActionsContext);
  if (!ctx) throw new Error("usePlayerActions precisa do PlayerProvider");
  return ctx;
}

export function usePlayer(): PlayerContextType {
  const state = usePlayerState();
  const actions = usePlayerActions();
  return useMemo(() => ({ ...state, ...actions }), [state, actions]);
}
