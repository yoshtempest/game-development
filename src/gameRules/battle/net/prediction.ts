/**
 * Previsão curta de posição entre dois pacotes da rede (dead reckoning).
 *
 * Vale só para o que se desenha do outro aparelho: vida, golpe e fase continuam
 * vindo do pacote.
 */
export type NetPoint = { x: number; y: number };
export type NetSample = NetPoint & { at: number };

/** Teto da previsão: além disso o palpite erra mais do que ajuda. */
export const MAX_PREDICTION_MS = 100;

/**
 * Sem pacote por este tempo, quem se movia parou: o alvo volta ao último ponto
 * real. O líder não reenvia estado idêntico, então o silêncio é o único aviso.
 */
export const PREDICTION_EXPIRES_MS = 250;

/** Velocidade (px/ms) acima disto é salto de correção, não movimento. */
const MAX_SPEED = 4;

function axisSpeed(from: number, to: number, ms: number) {
  const speed = (to - from) / ms;
  return Math.abs(speed) <= MAX_SPEED ? speed : 0;
}

/** Velocidade (px/ms) entre dois pacotes; zero quando não dá para medir. */
export function measureVelocity(
  previous: NetSample | null,
  next: NetSample,
): NetPoint {
  const ms = previous ? next.at - previous.at : 0;
  if (!previous || ms <= 0) return { x: 0, y: 0 };
  return {
    x: axisSpeed(previous.x, next.x, ms),
    y: axisSpeed(previous.y, next.y, ms),
  };
}

/** Onde a entidade deve estar agora, a partir do último pacote. */
export function predictPosition(
  sample: NetSample,
  velocity: NetPoint,
  now: number,
): NetPoint {
  const elapsed = Math.max(0, now - sample.at);
  if (elapsed >= PREDICTION_EXPIRES_MS) return { x: sample.x, y: sample.y };
  const ms = Math.min(elapsed, MAX_PREDICTION_MS);
  return { x: sample.x + velocity.x * ms, y: sample.y + velocity.y * ms };
}

/** O alvo ainda vai se mexer sozinho: quem o persegue não pode parar. */
export function isPredicting(
  sample: NetSample,
  velocity: NetPoint,
  now: number,
): boolean {
  if (velocity.x === 0 && velocity.y === 0) return false;
  return now - sample.at < PREDICTION_EXPIRES_MS;
}
