import { useEffect, useRef, useState } from "react";
import type { Dispatch, RefObject, SetStateAction } from "react";

import type { BattleManaApi } from "@/contexts/Battle/BattleManaContext";
import { useSkillGuard } from "@/hooks/battle/player/characters/skillGuard/useSkillGuard";
import { useStableCallback } from "@/hooks/useStableCallback";
import {
  createDomainKart,
  getKartDomainPhase,
  stepDomainKarts,
  type DomainKart,
  type KartDomainPhase,
} from "@/gameRules/battle/characters/srGuaxinim/kartDomain";
import { KartDomainConstants as C } from "@/data/characters/srGuaxinim/kartDomain";
import type { BasicHitOptions } from "@/utils/types/battle/basicHitOptions";
import type { PlaySound } from "@/utils/types/audio";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";

type Props = {
  player: Player;
  npc: { x: number };
  /** Pool de Energia espiritual usado para pagar a habilidade. */
  battleManaRef: RefObject<BattleManaApi | null>;
  isPausedRef: RefObject<boolean>;
  freezeActionsUntilRef: RefObject<number>;
  disabledRef: RefObject<boolean>;
  battleEndedRef: RefObject<boolean>;
  /** Golpe de área do funil de dano (`useBattleDamage.handleAbilityAreaHit`). */
  areaHit: (
    abilityId: string,
    x: number,
    y: number,
    radius: number,
    multiplier: number,
    options?: BasicHitOptions,
  ) => void;
  charges: number;
  chargesMax: number;
  setDelicia: Dispatch<SetStateAction<number>>;
  playSound: PlaySound;
};

/**
 * Expansão de Domínio do SrGuaxinim: o fundo pisca com o `expansion.webp`, fica
 * em tons de cinza e, enquanto o domínio está aberto, carrinhos-bomba saem dos
 * dois lados da arena atrás do inimigo principal.
 *
 * O domínio não para o mundo: o SrGuaxinim continua lutando no meio deles. Tudo
 * conta em ticks, então o menu aberto congela a cena inteira. Os carrinhos que
 * já estavam a caminho no fechamento terminam a corrida.
 */
export function useKartDomain({
  player,
  npc,
  battleManaRef,
  isPausedRef,
  freezeActionsUntilRef,
  disabledRef,
  battleEndedRef,
  areaHit,
  charges,
  chargesMax,
  setDelicia,
  playSound,
}: Props) {
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<KartDomainPhase | null>(null);
  const [karts, setKarts] = useState<readonly DomainKart[]>([]);
  const runningRef = useRef(false);
  const kartsRef = useRef<readonly DomainKart[]>([]);
  const ageRef = useRef(0);
  const nextIdRef = useRef(0);

  const { usable, usableRef } = useSkillGuard({
    player,
    character: "srGuaxinim",
    freezeActionsUntilRef,
    disabledRef,
    isPausedRef,
    battleEndedRef,
    extraCanUse: () =>
      charges >= chargesMax &&
      !runningRef.current &&
      (battleManaRef.current?.playerMana ?? 0) >= C.ENERGY_COST,
  });

  function updateKarts(next: readonly DomainKart[]) {
    kartsRef.current = next;
    setKarts(next);
  }

  function stop() {
    runningRef.current = false;
    setRunning(false);
    setPhase(null);
    updateKarts([]);
  }

  const tick = useStableCallback(() => {
    if (battleEndedRef.current) {
      stop();
      return;
    }
    if (isPausedRef.current) return;

    ageRef.current += C.TICK_MS;
    const age = ageRef.current;
    const open = age < C.DOMAIN_MS;
    setPhase(open ? getKartDomainPhase(age) : null);

    const { karts: next, exploded } = stepDomainKarts(kartsRef.current, npc.x);
    if (open && age >= C.FLASH_MS && age % C.SPAWN_EVERY_MS === 0) {
      next.push(createDomainKart(nextIdRef.current++, player.groundY));
    }
    updateKarts(next);

    for (const { x, y } of exploded) {
      playSound("carExplosion");
      // Sem carga: a barra inteira já foi paga, e dezenas de explosões a
      // encheriam de novo antes de o domínio fechar.
      areaHit("kartDomain", x, y, C.EXPLOSION_RADIUS_PX, C.DAMAGE_MULTIPLIER, {
        grantCharge: false,
        keepPose: true,
      });
    }
    if (!open && next.length === 0) stop();
  });

  useEffect(() => {
    if (!running) return;
    const id = setGameInterval(tick, C.TICK_MS);
    return () => clearGameInterval(id);
  }, [running, tick]);

  const press = useStableCallback(() => {
    if (!usableRef.current || runningRef.current) return;
    if (!battleManaRef.current?.consumeMana(C.ENERGY_COST)) return;
    runningRef.current = true;
    ageRef.current = 0;
    setDelicia(0);
    setPhase("flashing");
    setRunning(true);
    playSound("domainInitiate");
  });

  return { usable, press, phase, karts };
}

export type KartDomainApi = ReturnType<typeof useKartDomain>;
