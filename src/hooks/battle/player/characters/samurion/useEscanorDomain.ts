import { useEffect, useRef, useState } from "react";
import type { Dispatch, RefObject, SetStateAction } from "react";

import { useSkillGuard } from "@/hooks/battle/player/characters/skillGuard/useSkillGuard";
import { useStableCallback } from "@/hooks/useStableCallback";
import {
  ESCANOR_DOMAIN_MS,
  IMPACT_AT,
  SENTENCE_AT,
  getEscanorSun,
  isEscanorState,
  type EscanorSun,
} from "@/gameRules/battle/characters/samurion/escanorDomain";
import { applyTime, clearTime, freezeWorldSpec } from "@/gameRules/battle/time";
import {
  applyVampirism,
  type VampirismStats,
} from "@/gameRules/battle/vampirism/applyVampirism";
import { DOMAIN_SHATTER_MS } from "@/data/characters/domainExpansions";
import { EscanorDomainConstants as C } from "@/data/characters/samurion/escanor";
import type { PlaySound } from "@/utils/types/audio";
import type { SpawnDamageFn } from "@/utils/types/battle/spawnDamageFn";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";

type Props = {
  /** Samuel com o machado do Escanor na mão. */
  enabled: boolean;
  player: Player;
  setPlayer: Dispatch<SetStateAction<Player>>;
  npc: { x: number; y: number };
  npcHP: number;
  npcMaxHp: number;
  setNpcHP: Dispatch<SetStateAction<number>>;
  /** Boss com outra fase pela frente: ele volta, então o domínio quebra. */
  hasNextPhase: boolean;
  /** Desfecho do execute: vitória ou a próxima fase do boss. */
  onNpcKilled: () => void;
  vampirism: VampirismStats;
  playerMaxHp: number;
  setPlayerHP: Dispatch<SetStateAction<number>>;
  spawnDamageNumber: SpawnDamageFn;
  registerHitRef: RefObject<(damage: number) => void>;
  freezeActionsUntilRef: RefObject<number>;
  timeRef: RefObject<TimeEffect[]>;
  isPausedRef: RefObject<boolean>;
  isMenuOpen: boolean;
  battleEndedRef: RefObject<boolean>;
  disabledRef: RefObject<boolean>;
  charges: number;
  chargesMax: number;
  setDelicia: Dispatch<SetStateAction<number>>;
  playSound: PlaySound;
};

/**
 * Expansão de Domínio do Samuel com o machado do Escanor: o fundo se forma, um
 * sol nasce acima dele e, na sentença, voa até o inimigo principal e o reduz a
 * cinzas. É um execute como o Mugetsu: tira a vida inteira sem passar pela
 * armadura, e o `isEnding` fica ligado do lançamento até as cinzas assentarem,
 * para o lifecycle não encerrar a luta no meio da cena.
 *
 * Tudo sai da idade do domínio, que só avança com o menu fechado.
 */
export function useEscanorDomain({
  enabled,
  player,
  setPlayer,
  npc,
  npcHP,
  npcMaxHp,
  setNpcHP,
  hasNextPhase,
  onNpcKilled,
  vampirism,
  playerMaxHp,
  setPlayerHP,
  spawnDamageNumber,
  registerHitRef,
  freezeActionsUntilRef,
  timeRef,
  isPausedRef,
  isMenuOpen,
  battleEndedRef,
  disabledRef,
  charges,
  chargesMax,
  setDelicia,
  playSound,
}: Props) {
  const [active, setActive] = useState(false);
  const [shattering, setShattering] = useState(false);
  const [sun, setSun] = useState<EscanorSun | null>(null);
  const [ashes, setAshes] = useState(false);
  const activeRef = useRef(false);
  const ageRef = useRef(0);

  const { usable, usableRef, shouldCancelRef } = useSkillGuard({
    player,
    character: "samurion",
    freezeActionsUntilRef,
    disabledRef,
    isPausedRef,
    battleEndedRef,
    extraCanUse: () =>
      enabled && charges >= chargesMax && !activeRef.current && npcHP > 0,
  });

  // Com vida de novo (próxima fase, treino, nova tentativa) ele não é mais cinza.
  useEffect(() => {
    if (npcHP > 0) setAshes(false);
  }, [npcHP]);

  function setPose(state: PlayerEscanorState) {
    setPlayer((p) => (p.mode === "battle" ? { ...p, state } : p));
  }

  function releasePlayer() {
    freezeActionsUntilRef.current = Date.now();
    setPlayer((p) => (isEscanorState(p.state) ? { ...p, state: "idle" } : p));
  }

  function finish() {
    activeRef.current = false;
    timeRef.current = clearTime(timeRef.current, C.TIME_ID);
    setActive(false);
    setShattering(false);
    setSun(null);
    releasePlayer();
  }

  function burnEnemy() {
    setNpcHP(0);
    setAshes(true);
    spawnDamageNumber(npcMaxHp, npc.x, npc.y, "special");
    registerHitRef.current(npcMaxHp);
    applyVampirism({
      damage: npcMaxHp,
      source: "other",
      vampirism,
      playerMaxHp,
      setPlayerHP,
    });
    playSound("explosion");
  }

  const tick = useStableCallback(() => {
    if (!activeRef.current || isMenuOpen) return;
    const before = ageRef.current;
    if (before < SENTENCE_AT && shouldCancelRef.current()) {
      finish();
      return;
    }
    const age = before + C.TICK_MS;
    ageRef.current = age;
    const reached = (at: number) => before < at && age >= at;

    if (reached(C.OPENING_MS)) playSound("chargeAttack");
    if (reached(SENTENCE_AT)) {
      battleEndedRef.current = true;
      setPose("escanorSentence");
    }
    if (reached(IMPACT_AT)) burnEnemy();
    if (reached(ESCANOR_DOMAIN_MS) && hasNextPhase) {
      // A quebra é só visual: o jogador já volta a agir.
      releasePlayer();
      setShattering(true);
      playSound("domainBreak");
    }

    const end = ESCANOR_DOMAIN_MS + (hasNextPhase ? DOMAIN_SHATTER_MS : 0);
    if (age >= end) {
      finish();
      onNpcKilled();
      return;
    }
    setSun(getEscanorSun(age, player, npc));
  });

  useEffect(() => {
    if (!active) return;
    const id = setGameInterval(tick, C.TICK_MS);
    return () => clearGameInterval(id);
  }, [active, tick]);

  useEffect(() => {
    return () => {
      // Desmontou no meio do domínio: não deixa o mundo congelado para trás.
      if (activeRef.current) {
        timeRef.current = clearTime(timeRef.current, C.TIME_ID);
      }
    };
  }, [timeRef]);

  const press = useStableCallback(() => {
    if (activeRef.current || !usableRef.current) return;
    activeRef.current = true;
    ageRef.current = 0;
    setDelicia(0);
    // Folga: quem encerra é o `finish`, e o tick pode atrasar em aparelho lento.
    const maxMs = (ESCANOR_DOMAIN_MS + DOMAIN_SHATTER_MS) * 2;
    timeRef.current = applyTime(
      timeRef.current,
      freezeWorldSpec(C.TIME_ID, maxMs),
    );
    freezeActionsUntilRef.current = Math.max(
      freezeActionsUntilRef.current,
      Date.now() + maxMs,
    );
    setPlayer((p) => ({
      ...p,
      state: "escanorInvokSun",
      battleDirection: npc.x < p.x ? "left" : "right",
    }));
    setShattering(false);
    setActive(true);
    playSound("domainInitiate");
  });

  return { active, shattering, usable, press, sun, ashes };
}

export type EscanorDomainApi = ReturnType<typeof useEscanorDomain>;
