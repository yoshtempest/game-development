import {
  getParryGrade,
  getParryTapAge,
  type ParryGrade,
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

/** Ponto único: todo golpe que aceita parry pergunta aqui. Null = não aparou. */
export function readParry({
  taps,
  playerX,
  attackerX,
  isPvp = false,
}: ParryCheck): ParryGrade | null {
  if (!taps) return null;
  return getParryGrade(
    getParryTapAge(taps, playerX, attackerX, Date.now()),
    isTouchDevice(),
    isPvp,
  );
}
