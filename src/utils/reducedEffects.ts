import { createExternalStore } from "@/utils/createExternalStore";
import { REDUCED_EFFECTS_KEY } from "@/data/storageKeys";

/**
 * "Reduzir efeitos": sem tremor de câmera, clarões de tela cheia nem animação
 * de ambiente. Sem escolha salva, segue a preferência do sistema.
 */
function readReducedEffects(): boolean {
  const saved = localStorage.getItem(REDUCED_EFFECTS_KEY);
  if (saved !== null) return saved === "true";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export const reducedEffectsStore = createExternalStore(readReducedEffects);

let isReduced = false;

/** O CSS (`styles/reducedEffects.css`) lê o atributo do `<html>`. */
function apply() {
  isReduced = readReducedEffects();
  document.documentElement.dataset.reducedEffects = isReduced ? "on" : "off";
}

apply();

/** Leitura fora do React, para laços que rodam a cada passo da batalha. */
export function hasReducedEffects(): boolean {
  return isReduced;
}

export function toggleReducedEffects() {
  localStorage.setItem(REDUCED_EFFECTS_KEY, String(!isReduced));
  apply();
  reducedEffectsStore.emitChange();
}
