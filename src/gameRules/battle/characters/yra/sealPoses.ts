const YRA_SEAL_STATES: ReadonlySet<PlayerState> = new Set<PlayerYraSealState>([
  "yraPreparing",
  "yraCanalizating",
  "yraConjuration",
  "yraSpill",
  "yraFocus",
  "yraMix",
]);

export function isYraSealState(state: PlayerState): boolean {
  return YRA_SEAL_STATES.has(state);
}

/** Poses que só esperam o próximo selo: aceitam o clique antes de terminar. */
export function isYraWaitingState(state: PlayerState): boolean {
  return state === "yraPreparing" || state === "yraMix";
}
