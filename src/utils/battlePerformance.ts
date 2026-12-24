import { createExternalStore } from "@/utils/createExternalStore";
import { PERFORMANCE_MODE_KEY } from "@/data/storageKeys";

/**
 * Modo desempenho da batalha.
 *
 * A simulação roda sempre no mesmo passo. O que muda é quantas vezes o React
 * redesenha: num aparelho lento, um desenho a cada {@link LOW_RENDER_EVERY}
 * passos, com o CSS interpolando o movimento entre eles
 * (`styles/battlePerformance.css`).
 *
 * - `auto`: liga sozinho quando os renders da batalha saem caros.
 * - `on` / `off`: decisão do jogador no menu de config.
 */
export type PerformanceMode = "auto" | "on" | "off";

export const PERFORMANCE_MODES: readonly PerformanceMode[] = [
  "auto",
  "on",
  "off",
];

/** No modo desempenho, um render a cada 3 passos do relógio (60 ms). */
const LOW_RENDER_EVERY = 3;

/**
 * Custo médio de um render (ms) a partir do qual o aparelho conta como lento.
 * Acima disso, renderizar a cada passo de 20 ms toma quase metade da thread.
 * O build de desenvolvimento renderiza bem mais devagar, daí o teto próprio.
 */
const SLOW_RENDER_MS = import.meta.env.DEV ? 30 : 7;
/** Renders medidos antes de decidir: os primeiros são lentos em todo aparelho. */
const WARMUP_SAMPLES = 40;
const COST_SMOOTHING = 0.05;

let isSlowDevice = false;
let samples = 0;
let averageCost = 0;

function readMode(): PerformanceMode {
  const saved = localStorage.getItem(PERFORMANCE_MODE_KEY);
  return PERFORMANCE_MODES.find((mode) => mode === saved) ?? "auto";
}

export const performanceModeStore = createExternalStore(readMode);

let isLow = false;

function applyMode() {
  const mode = readMode();
  isLow = mode === "on" || (mode === "auto" && isSlowDevice);
  document.documentElement.dataset.battlePerformance = isLow ? "low" : "high";
}

applyMode();

export function setPerformanceMode(mode: PerformanceMode) {
  localStorage.setItem(PERFORMANCE_MODE_KEY, mode);
  applyMode();
  performanceModeStore.emitChange();
}

/** auto → on → off → auto (linha "Modo desempenho" da config). */
export function cyclePerformanceMode() {
  const next = PERFORMANCE_MODES.indexOf(readMode()) + 1;
  setPerformanceMode(
    PERFORMANCE_MODES[next % PERFORMANCE_MODES.length] ?? "auto",
  );
}

/** De quantos em quantos passos do relógio o estado vai para a tela. */
export function getRenderEvery(): number {
  return isLow ? LOW_RENDER_EVERY : 1;
}

let meterCount = 0;
let meterTotal = 0;

/** Desenhos da batalha desde a última leitura; ler zera a conta (medidor). */
export function takeRenderCosts(): { count: number; averageMs: number } {
  const count = meterCount;
  const averageMs = count > 0 ? meterTotal / count : 0;
  meterCount = 0;
  meterTotal = 0;
  return { count, averageMs };
}

/**
 * Registra o custo de um render da batalha. Uma vez lento, o aparelho fica
 * assim até recarregar: medir de novo faria o modo ligar e desligar no meio da
 * luta, já que ele mesmo alivia a carga que o ligou.
 */
export function reportBattleRenderCost(ms: number) {
  meterCount += 1;
  meterTotal += ms;
  if (isSlowDevice) return;

  samples += 1;
  if (samples <= WARMUP_SAMPLES) return;
  averageCost =
    samples === WARMUP_SAMPLES + 1
      ? ms
      : averageCost + (ms - averageCost) * COST_SMOOTHING;

  if (samples > WARMUP_SAMPLES * 2 && averageCost > SLOW_RENDER_MS) {
    isSlowDevice = true;
    applyMode();
  }
}
