import {
  getParryTapAge,
  getParryWindowMs,
  type ParryTaps,
} from "@/gameRules/battle/parry";
import { isTouchDevice } from "@/utils/inputDevice";

type ParryCheck = {
  taps: ParryTaps | undefined;
  playerX: number;
  /** Sem posição de quem bate, qualquer direção vale. */
  attackerX: number | undefined;
  isPvp?: boolean;
};

/** Ponto único: todo golpe que aceita parry pergunta aqui. */
export function isParryTap({
  taps,
  playerX,
  attackerX,
  isPvp = false,
}: ParryCheck): boolean {
  if (!taps) return false;
  return (
    getParryTapAge(taps, playerX, attackerX, Date.now()) <=
    getParryWindowMs(isTouchDevice(), isPvp)
  );
}
