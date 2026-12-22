import { EscanorDomainConstants as C } from "@/data/characters/samurion/escanor";

/** Instantes da linha do tempo, contados do início do domínio. */
const SUN_AT = C.OPENING_MS;
/** Ele aponta para o inimigo: daqui em diante o golpe não é mais cancelado. */
export const SENTENCE_AT = SUN_AT + C.SUN_GROW_MS + C.SUN_HOLD_MS;
const FLIGHT_AT = SENTENCE_AT + C.SENTENCE_MS;
export const IMPACT_AT = FLIGHT_AT + C.SUN_FLIGHT_MS;
export const ESCANOR_DOMAIN_MS = IMPACT_AT + C.ASHES_MS;

export type EscanorSun = {
  /** Pés de quem invocou. */
  x: number;
  y: number;
  /** Pés do alvo. */
  targetX: number;
  targetY: number;
  /** 0 a 1: o quanto já nasceu e o quanto já percorreu até o alvo. */
  grow: number;
  flight: number;
  /** Já atingiu o alvo: só o clarão fica em cena. */
  exploded: boolean;
};

function ratio(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** O sol naquele instante, ou `null` quando ele não está em cena. */
export function getEscanorSun(
  ageMs: number,
  from: { x: number; y: number },
  target: { x: number; y: number },
): EscanorSun | null {
  if (ageMs < SUN_AT || ageMs >= IMPACT_AT + C.FLASH_MS) return null;
  // Sai devagar e chega rápido: o peso do sol aparece na arrancada.
  const flight = ratio((ageMs - FLIGHT_AT) / C.SUN_FLIGHT_MS) ** 2;
  return {
    x: from.x,
    y: from.y,
    targetX: target.x,
    targetY: target.y,
    grow: ratio((ageMs - SUN_AT) / C.SUN_GROW_MS),
    flight,
    exploded: ageMs >= IMPACT_AT,
  };
}

export function isEscanorState(
  state: PlayerState,
): state is PlayerEscanorState {
  return state === "escanorInvokSun" || state === "escanorSentence";
}
