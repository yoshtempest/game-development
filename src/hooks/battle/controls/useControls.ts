import type { Props } from "./types";
import { useEffect } from "react";
import { useGameControls } from "@/contexts/GameControlsContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import { isTouchDevice } from "@/utils/inputDevice";
import { getComboAction } from "@/data/battle/comboActions";

/**
 * Layer de input da batalha base.
 *
 * Não tem `onOpen`: o special saiu de `g`/Tab e virou botão de habilidade, e
 * o open agora abre a BattleNavbar (tratado em `useGameKeyboard`/`GameButtons`
 * fora da layer). Layers empurradas por cima (clone do ematron, baú) podem
 * ter `onOpen` próprio — a checagem vem antes do fallback de batalha.
 */

const HOLD_DISCRIMINATOR = 150;
/**
 * O toque dura mais que a tecla: com 150 ms, um toque comum virava carga de
 * energia e o ataque não saía.
 */
const TOUCH_HOLD_DISCRIMINATOR = 250;

export function useBattleControls({
  attack,
  blockStart,
  blockEnd,
  handlePlayerHit,
  isLateCounter,
  disabled,
  playerState,
  onChargePress,
  onChargeRelease,
  onChargeCancel,
  onComboRelease,
  chargeAfterAttack = false,
  chargeHoldMs,
}: Props) {
  const { pushControls } = useGameControls();

  const attackRef = useLatestRef(attack);
  const blockStartRef = useLatestRef(blockStart);
  const blockEndRef = useLatestRef(blockEnd);
  const playerHitRef = useLatestRef(handlePlayerHit);
  const isLateCounterRef = useLatestRef(isLateCounter);
  const chargePressRef = useLatestRef(onChargePress ?? (() => {}));
  const chargeReleaseRef = useLatestRef(onChargeRelease ?? (() => {}));
  const chargeCancelRef = useLatestRef(onChargeCancel ?? (() => {}));
  const comboReleaseRef = useLatestRef(onComboRelease ?? (() => {}));

  const hasChargeRef = useLatestRef(!!onChargePress);

  const playerStateRef = useLatestRef(playerState);

  const pushControlsRef = useLatestRef(pushControls);

  useEffect(() => {
    if (disabled) return;

    const hasCharge = hasChargeRef.current;
    const holdMs =
      chargeHoldMs ??
      (isTouchDevice() ? TOUCH_HOLD_DISCRIMINATOR : HOLD_DISCRIMINATOR);
    let holdTimer: ReturnType<typeof setTimeout> | null = null;
    let isHoldingCharge = false;

    const controls = {
      onConfirm: () => {
        // Nos estados de combo o confirm vira ataque direto, nunca carga.
        const isComboState =
          getComboAction(playerStateRef.current) !== null ||
          isLateCounterRef.current();
        if (hasCharge && !isComboState) {
          if (holdTimer || isHoldingCharge) return;
          // SrGuaxinim: o ataque sai já no press; segurar por mais de
          // `chargeHoldMs` troca o ORA pela carga de energia.
          if (chargeAfterAttack) {
            attackRef.current();
            playerHitRef.current();
          }
          holdTimer = setTimeout(() => {
            chargePressRef.current();
            holdTimer = null;
            isHoldingCharge = true;
          }, holdMs);
        } else {
          attackRef.current();
          playerHitRef.current();
        }
      },

      onConfirmRelease: hasCharge
        ? () => {
            if (holdTimer) {
              clearTimeout(holdTimer);
              holdTimer = null;
              if (chargeAfterAttack) {
                comboReleaseRef.current();
              } else {
                attackRef.current();
                playerHitRef.current();
              }
              return;
            }
            isHoldingCharge = false;
            chargeReleaseRef.current();
            if (chargeAfterAttack) comboReleaseRef.current();
          }
        : () => {
            comboReleaseRef.current();
          },

      onCancel: () => {
        blockStartRef.current();
      },

      onCancelRelease: () => {
        blockEndRef.current();
      },

      onUp: hasCharge
        ? () => {
            chargeCancelRef.current();
          }
        : undefined,

      onDown: hasCharge
        ? () => {
            chargeCancelRef.current();
          }
        : undefined,

      onLeft: hasCharge
        ? () => {
            chargeCancelRef.current();
          }
        : undefined,

      onRight: hasCharge
        ? () => {
            chargeCancelRef.current();
          }
        : undefined,
    };

    const remove = pushControlsRef.current(controls);

    return () => {
      if (holdTimer) clearTimeout(holdTimer);
      remove();
    };
  }, [
    chargeAfterAttack,
    chargeHoldMs,
    disabled,
    hasChargeRef,
    playerStateRef,
    pushControlsRef,
    attackRef,
    blockEndRef,
    blockStartRef,
    chargeCancelRef,
    chargePressRef,
    chargeReleaseRef,
    comboReleaseRef,
    playerHitRef,
    isLateCounterRef,
  ]);
}
