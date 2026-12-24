import { getRenderEvery } from "@/utils/battlePerformance";

/**
 * Relógio único da batalha.
 *
 * Cada `setInterval` é uma tarefa própria do navegador, e cada tarefa que
 * muda estado vira um render da batalha inteira. Com NPC, gravidade, summons,
 * projéteis e câmera em intervalos separados, um celular chegava a fazer mais
 * de 200 renders por segundo para desenhar 60 quadros. Aqui todos os ticks
 * vencidos rodam na **mesma** tarefa, então o React agrupa tudo num render só.
 *
 * A API imita `setInterval`/`clearInterval`. O id é um objeto próprio de
 * propósito: passar um id daqui para o `clearInterval` nativo não compila.
 */

/** Passo da grade (ms): teto de ~50 renders de simulação por segundo. */
export const GAME_TICK_MS = 20;

/** O navegador não dispara intervalos aninhados abaixo disso. */
const MIN_INTERVAL_MS = 4;

export type GameIntervalId = {
  readonly callback: () => void;
  readonly period: number;
  /** Teto de chamadas por passo; só passa de 1 em ticks mais curtos que a grade. */
  readonly maxCalls: number;
  nextAt: number;
};

const intervals = new Set<GameIntervalId>();
/** Estados mudados desde o último desenho, à espera do próximo. */
const pendingRenders = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;
let lastTickAt = 0;
let tickCount = 0;
let isTicking = false;

function runInterval(entry: GameIntervalId, now: number) {
  // Meio passo de folga: um tick de 30 ms alterna entre 20 e 40 e mantém a
  // média, em vez de sempre arredondar para cima.
  const deadline = now + GAME_TICK_MS / 2;
  let calls = 0;

  while (
    calls < entry.maxCalls &&
    entry.nextAt <= deadline &&
    intervals.has(entry)
  ) {
    calls += 1;
    entry.nextAt += entry.period;
    entry.callback();
  }

  // Aparelho atrasado: descarta o que ficou para trás, como o `setInterval`.
  // Acumular faria a batalha disparar em rajada depois de um engasgo.
  if (entry.nextAt < now) entry.nextAt = now + entry.period;
}

function tick() {
  const now = performance.now();
  lastTickAt = now;
  tickCount += 1;
  isTicking = true;

  for (const entry of [...intervals]) {
    if (!intervals.has(entry)) continue;
    try {
      runInterval(entry, now);
    } catch (error) {
      // Um tick quebrado não pode parar os outros.
      reportError(error);
    }
  }

  isTicking = false;
  if (tickCount % getRenderEvery() === 0) flushRenders();
}

function flushRenders() {
  const renders = [...pendingRenders];
  pendingRenders.clear();
  for (const render of renders) render();
}

/**
 * Entrega um estado à tela. Dentro de um passo do relógio, espera o próximo
 * desenho (`getRenderEvery`); fora dele — toque, tecla, effect — vai na hora.
 */
export function requestRender(render: () => void) {
  if (isTicking) {
    pendingRenders.add(render);
    return;
  }
  pendingRenders.delete(render);
  render();
}

export function setGameInterval(
  callback: () => void,
  ms: number,
): GameIntervalId {
  const now = performance.now();

  if (timer === null) {
    timer = setInterval(tick, GAME_TICK_MS);
    lastTickAt = now;
  }

  const period = Math.max(MIN_INTERVAL_MS, ms);
  const entry: GameIntervalId = {
    callback,
    period,
    maxCalls: Math.max(1, Math.ceil(GAME_TICK_MS / period)),
    // Conta do último passo, não de agora: um effect que se registra de novo a
    // cada render perderia um passo por vez e rodaria na metade da velocidade.
    nextAt: Math.min(lastTickAt, now) + period,
  };
  intervals.add(entry);
  return entry;
}

export function clearGameInterval(id: GameIntervalId | null | undefined) {
  if (!id) return;
  intervals.delete(id);

  if (intervals.size === 0 && timer !== null) {
    clearInterval(timer);
    timer = null;
    // Sem relógio não há próximo passo para entregar o que ficou pendente.
    if (!isTicking) flushRenders();
  }
}
