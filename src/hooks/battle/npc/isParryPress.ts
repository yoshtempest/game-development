import { getParryWindowMs } from "@/gameRules/battle/parryWindow";
import { isTouchDevice } from "@/utils/inputDevice";
import { timeSinceParryInput } from "./timeSinceParryInput";

type PressRef = React.RefObject<number> | undefined;

/** Parry contra golpe de NPC. */
export function isParryPress(...pressRefs: PressRef[]): boolean {
  return (
    timeSinceParryInput(...pressRefs) <= getParryWindowMs(isTouchDevice(), false)
  );
}

/** Parry contra o oponente do duelo. */
export function isPvpParryPress(...pressRefs: PressRef[]): boolean {
  return (
    timeSinceParryInput(...pressRefs) <= getParryWindowMs(isTouchDevice(), true)
  );
}
