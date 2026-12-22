import { useEffect, useRef, useState } from "react";

import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";

/**
 * Fração da vida máxima recuperada de uma vez que conta como cura. Abaixo
 * disso é vampirismo de golpe ou regeneração, e animar cada um deixaria a
 * aura ligada a luta inteira.
 */
const MIN_HEAL_RATIO = 0.05;

/** Mudou a vida máxima (subir de nível, trocar de personagem): não é cura. */
const MAX_HP_CHANGE_GRACE_MS = 200;

type Props = {
  playerHP: number;
  playerMaxHp: number;
  state: PlayerState;
};

/**
 * Contador que sobe a cada cura do jogador na batalha (issue #735), venha ela
 * de poção, pet ou passiva. Observa a vida em vez de cada fonte: cura nova já
 * nasce animada.
 *
 * A Conversão de Energia do Natsuki fica de fora — ela tem o próprio efeito,
 * preso à pose `heal`/`heal2`.
 */
export function useHealPulse({ playerHP, playerMaxHp, state }: Props): number {
  const [pulse, setPulse] = useState(0);
  const prevRef = useRef({ hp: playerHP, max: playerMaxHp, maxChangedAt: 0 });
  const isOwnHealPose = ALL_PREDICATES.isHeal(state);

  useEffect(() => {
    const prev = prevRef.current;
    const now = Date.now();
    const maxChangedAt = playerMaxHp === prev.max ? prev.maxChangedAt : now;
    prevRef.current = { hp: playerHP, max: playerMaxHp, maxChangedAt };

    const healed = playerHP - prev.hp;
    // Sair do zero é recomeço de batalha, não cura.
    if (prev.hp <= 0 || healed < playerMaxHp * MIN_HEAL_RATIO) return;
    if (now - maxChangedAt < MAX_HP_CHANGE_GRACE_MS || isOwnHealPose) return;
    setPulse((current) => current + 1);
  }, [isOwnHealPose, playerHP, playerMaxHp]);

  return pulse;
}
