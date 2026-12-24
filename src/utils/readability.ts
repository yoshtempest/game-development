import { FONT_SCALE_KEY, HIGH_CONTRAST_KEY } from "@/data/storageKeys";
import { createExternalStore } from "@/utils/createExternalStore";

/** Tamanhos do texto. O maior ainda cabe nos menus sem cortar botão. */
export const FONT_SCALES = [1, 1.15, 1.3] as const;

type Readability = { fontScale: number; isHighContrast: boolean };

function readReadability(): Readability {
  const saved = Number(localStorage.getItem(FONT_SCALE_KEY));
  return {
    fontScale: FONT_SCALES.find((scale) => scale === saved) ?? 1,
    isHighContrast: localStorage.getItem(HIGH_CONTRAST_KEY) === "true",
  };
}

export const readabilityStore = createExternalStore(readReadability);

/** O CSS lê `--font-scale` (variables.css) e o atributo (highContrast.css). */
export function applyReadability() {
  const { fontScale, isHighContrast } = readReadability();
  const root = document.documentElement;
  root.style.setProperty("--font-scale", String(fontScale));
  root.dataset.highContrast = isHighContrast ? "on" : "off";
}

function update(key: string, value: string) {
  localStorage.setItem(key, value);
  applyReadability();
  readabilityStore.emitChange();
}

export function cycleFontScale() {
  const index = FONT_SCALES.findIndex(
    (scale) => scale === readReadability().fontScale,
  );
  update(FONT_SCALE_KEY, String(FONT_SCALES[(index + 1) % FONT_SCALES.length]));
}

export function toggleHighContrast() {
  update(HIGH_CONTRAST_KEY, String(!readReadability().isHighContrast));
}
