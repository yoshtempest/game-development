import type { Props, DomainExpansionApi } from "./types";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import { applyVampirism } from "@/gameRules/battle/vampirism/applyVampirism";
import { getProjectileCenter } from "@/gameRules/npc/projectile/projectileDamage";
import { getDomainExecute } from "@/gameRules/battle/domainExecute";
import { applyTime, clearTime, freezeWorldSpec } from "@/gameRules/battle/time";
import { BATTLE_LIMITS } from "@/gameRules/movement/constants";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";

import { useSkillGuard } from "@/hooks/battle/player/characters/skillGuard/useSkillGuard";
import {
  usePausableTimers,
  type PausableTimerHandle,
} from "@/hooks/battle/utilities/pausableTimers/usePausableTimers";
import { useMenuPauseShift } from "@/hooks/battle/utilities/useMenuPauseShift";
import { DOMAIN_SHATTER_MS } from "@/data/characters/domainExpansions";
import {
  DOMAIN_EXPANSION_BLINK_IN_MS,
  DOMAIN_EXPANSION_BLINK_OUT_MS,
  DOMAIN_EXPANSION_DISINTEGRATION_MS,
  DOMAIN_EXPANSION_MUGETSU_MS,
  DOMAIN_EXPANSION_PRE_MS,
  DOMAIN_EXPANSION_TIME_ID,
  DOMAIN_EXPANSION_TOTAL_MS,
  DOMAIN_EXPANSION_SWEEP_SPEED,
} from "@/data/characters/marshadow/marshadowDomainExpansion";
import type {
  MugetsuBlink,
  MugetsuDisintegrationTarget,
  MugetsuSweep,
} from "@/utils/types/battle/mugetsu";
import {
  clearGameInterval,
  setGameInterval,
  type GameIntervalId,
} from "@/utils/gameTicker";

/**
 * Expansão de Domínio do marshadow: o jogador troca para preMugetsu.webp, dá um
 * blink visual e se teletransporta para a ponta mais próxima do mapa; no pico
 * (mugetsu.webp) uma nova instância (mugetsuEffect.webp) cobre toda a altura do
 * mapa e varre de uma ponta à outra, matando tudo que toca — menos o NPC
 * principal de chefe para cima, que perde parte da vida (`getDomainExecute`). A batalha só encerra quando a varredura chega na
 * outra ponta (via onNpcKilled) — por isso o isEnding é setado no spawn do
 * efeito, bloqueando o lifecycle enquanto ela percorre o mapa. Custo: as 40
 * cargas da barra da Expansão (sem cooldown próprio).
 */
export function useMugetsuExpansion({
  player,
  setPlayer,
  npc,
  mainNpcType,
  mainNpcPhase,
  mainNpcIsBoss,
  mainNpcClass,
  isAlfa,
  summons,
  setSummons,
  vampirism,
  playerMaxHp,
  setPlayerHP,
  projectiles,
  setProjectiles,
  setNpcHP,
  npcHP,
  npcMaxHp,
  giveSummonRewards,
  spawnDamageNumber,
  registerHitRef,
  freezeActionsUntilRef,
  timeRef,
  isPausedRef,
  isMenuOpen,
  battleEndedRef,
  disabledRef,
  startSpecialIntro,
  onNpcKilled,
  playSound,
  charges,
  chargesMax,
  setDelicia,
}: Props): DomainExpansionApi {
  const [mugetsuSweep, setMugetsuSweep] = useState<MugetsuSweep | null>(null);
  const [domainExpansionActive, setDomainExpansionActive] = useState(false);
  const [shattering, setShattering] = useState(false);
  const [mugetsuBlink, setMugetsuBlink] = useState<MugetsuBlink>(null);
  const [disintegrating, setDisintegrating] = useState<
    MugetsuDisintegrationTarget[]
  >([]);

  const activeRef = useRef(false);
  const sweepStartRef = useRef(0);
  /** True quando a varredura chegou na outra ponta (resta o corte terminar). */
  const sweepEndedRef = useRef(false);
  /** Conta síncrona de alvos ainda desintegrando (independe do state commit). */
  const pendingDisintegrationsRef = useRef(0);
  const npcKilledRef = useRef(false);
  /** A varredura passou pelo NPC principal e ele continuou de pé. */
  const npcSurvivedRef = useRef(false);
  const killedSummonIdsRef = useRef(new Set<string>());
  const disintegratedProjectileIdsRef = useRef(new Set<string>());
  const completeFiredRef = useRef(false);
  /** True quando o fim da varredura já foi resolvido (dreno/teardown/quebra). */
  const endFiredRef = useRef(false);
  const tickTimerRef = useRef<GameIntervalId | null>(null);
  /** Watchdog `DOMAIN_EXPANSION_TOTAL_MS` — handle do timer pausável. */
  const capHandleRef = useRef<PausableTimerHandle | null>(null);

  const playerRef = useLatestRef(player);
  const npcRef = useLatestRef(npc);
  const summonsRef = useLatestRef(summons);
  const projectilesRef = useLatestRef(projectiles);
  const sweepRef = useLatestRef(mugetsuSweep);
  const npcHPRef = useLatestRef(npcHP);
  const npcMaxHpRef = useLatestRef(npcMaxHp);
  const mainNpcClassRef = useLatestRef(mainNpcClass);
  const onNpcKilledRef = useLatestRef(onNpcKilled);
  const mainNpcTypeRef = useLatestRef(mainNpcType);
  const mainNpcPhaseRef = useLatestRef(mainNpcPhase);
  const mainNpcIsBossRef = useLatestRef(mainNpcIsBoss);
  const isAlfaRef = useLatestRef(isAlfa);
  const chargesRef = useLatestRef(charges);
  const chargesMaxRef = useLatestRef(chargesMax);
  const setDeliciaRef = useLatestRef(setDelicia);
  const isMenuOpenRef = useLatestRef(isMenuOpen);
  const playSoundRef = useLatestRef(playSound);

  const { usable, usableRef, shouldCancelRef } = useSkillGuard({
    player,
    character: "marshadow",
    freezeActionsUntilRef,
    disabledRef,
    isPausedRef,
    battleEndedRef,
    extraCanUse: () =>
      chargesRef.current >= chargesMaxRef.current && !activeRef.current,
    extraCancel: () => !activeRef.current,
  });

  const timers = usePausableTimers(isMenuOpen);

  const clearTimers = useCallback(() => {
    timers.clear();
    capHandleRef.current = null;
  }, [timers]);

  const clearTimer = useCallback(() => {
    if (tickTimerRef.current != null) {
      clearGameInterval(tickTimerRef.current);
      tickTimerRef.current = null;
    }
  }, []);

  // Pausa do jogador congela o domínio: ao fechar o menu, devolve o tempo que
  // ficou parado à frente da varredura — sem isso a Expansão "queimaria" o
  // próprio tempo dentro do menu. O lock de ação e o congelamento do mundo são
  // deslocados uma vez só, para a batalha inteira, pelo `useBattlePauseShift`.
  useMenuPauseShift(isMenuOpen, ({ pausedMs }) => {
    if (!activeRef.current) return;
    if (sweepStartRef.current !== 0) sweepStartRef.current += pausedMs;
  });

  /**
   * Registra um alvo sendo desintegrado pela varredura. O corte na cena
   * persiste por `DOMAIN_EXPANSION_DISINTEGRATION_MS`; ao remover o último
   * alvo, o tick encerra a habilidade (só aí a vitória é disparada).
   */
  const registerDisintegration = useCallback(
    (target: MugetsuDisintegrationTarget) => {
      pendingDisintegrationsRef.current += 1;
      setDisintegrating((prev) =>
        prev.some((t) => t.id === target.id) ? prev : [...prev, target],
      );
      timers.schedule(() => {
        pendingDisintegrationsRef.current -= 1;
        setDisintegrating((prev) => prev.filter((t) => t.id !== target.id));
      }, DOMAIN_EXPANSION_DISINTEGRATION_MS);
    },
    [timers],
  );

  /** Encerra a habilidade (fim da varredura + corte ou cancelamento) e restaura o idle. */
  const finish = useCallback(() => {
    activeRef.current = false;
    clearTimers();
    clearTimer();
    sweepStartRef.current = 0;
    sweepEndedRef.current = false;
    pendingDisintegrationsRef.current = 0;
    timeRef.current = clearTime(timeRef.current, DOMAIN_EXPANSION_TIME_ID);
    setMugetsuSweep(null);
    setMugetsuBlink(null);
    setDomainExpansionActive(false);
    setShattering(false);
    setDisintegrating([]);
    setPlayer((p) =>
      p.mode !== "battle" || !ALL_PREDICATES.isDomainExpansion(p.state)
        ? p
        : { ...p, state: "idle" },
    );
    if (npcKilledRef.current && !completeFiredRef.current) {
      completeFiredRef.current = true;
      onNpcKilledRef.current();
    }
    // Ninguém morreu: devolve a luta que o início da varredura travou.
    if (npcSurvivedRef.current) {
      npcSurvivedRef.current = false;
      battleEndedRef.current = false;
    }
  }, [
    battleEndedRef,
    clearTimers,
    clearTimer,
    onNpcKilledRef,
    setPlayer,
    timeRef,
  ]);

  const finishRef = useLatestRef(finish);

  const cleanup = useCallback(() => {
    finish();
  }, [finish]);

  const cleanupRef = useLatestRef(cleanup);

  /**
   * Sobrou inimigo depois da varredura? Ou o NPC aguentou o golpe, ou é a
   * fase 2 de um boss (o mugetsu "mata" a fase 1 e o lifecycle segue).
   */
  const hasSurvivor = useCallback(() => {
    return (
      npcSurvivedRef.current ||
      (npcKilledRef.current &&
        mainNpcIsBossRef.current &&
        mainNpcPhaseRef.current === 1)
    );
  }, [mainNpcIsBossRef, mainNpcPhaseRef]);

  /**
   * Fim normal da varredura: se sobrou um boss de fase 2, o `expansion.webp`
   * estilhaça e desce (`DOMAIN_SHATTER_MS`) antes de sair de cena; sem
   * sobrevivente, encerra direto (a vitória vem pelo `finish`).
   *
   * Chamado pelo tick (16ms), que continua rodando até o `finish` — daí o
   * `endFiredRef` (uma vez só) e o watchdog (`capHandleRef`, que cortaria o
   * vidro no meio) sair de cena quando a quebra vai acontecer.
   */
  const endDomain = useCallback(() => {
    if (endFiredRef.current) return;
    endFiredRef.current = true;

    if (!hasSurvivor()) {
      finishRef.current();
      return;
    }

    if (capHandleRef.current != null) {
      timers.cancel(capHandleRef.current);
      capHandleRef.current = null;
    }
    // A quebra do vidro é SÓ visual: o personagem já recupera o controle no
    // instante em que ela começa (`DOMAIN_SHATTER_MS` é só o tempo do
    // expansion.webp caindo de cena). Antes ele ficava travado os 1,5s da queda,
    // abrindo uma janela para ser atacado sem reagir.
    freezeActionsUntilRef.current = Date.now();
    setPlayer((p) =>
      p.mode !== "battle" || !ALL_PREDICATES.isDomainExpansion(p.state)
        ? p
        : { ...p, state: "idle" },
    );
    setShattering(true);
    playSoundRef.current("domainBreak");
    timers.schedule(() => finishRef.current(), DOMAIN_SHATTER_MS);
  }, [
    finishRef,
    freezeActionsUntilRef,
    hasSurvivor,
    setPlayer,
    timers,
    playSoundRef,
  ]);

  const endDomainRef = useLatestRef(endDomain);

  /** Cruzou a frente da varredura em `frontX` (mata de 0 em `fromX` até lá). */
  const hasCrossed = useCallback(
    (targetX: number, sweep: MugetsuSweep, frontX: number) => {
      if (sweep.direction === "right") {
        return targetX >= sweep.fromX && targetX <= frontX;
      }
      return targetX <= sweep.fromX && targetX >= frontX;
    },
    [],
  );

  /** Aplica o golpe em tudo que a varredura cruzou. */
  const applyKillAt = useCallback(
    (frontX: number) => {
      const sweep = sweepRef.current;
      if (!sweep) return;

      // NPC principal: HP → 0 no toque, mas a vitória só vem no fim da
      // varredura + desintegração. O sprite-base some (hidden) e o corte na
      // cena assume o visual a partir de agora.
      const main = npcRef.current;
      const alreadyHit = npcKilledRef.current || npcSurvivedRef.current;
      if (!alreadyHit && hasCrossed(main.x, sweep, frontX)) {
        const { damage, isLethal } = getDomainExecute(
          mainNpcClassRef.current,
          npcHPRef.current,
          npcMaxHpRef.current,
        );
        npcKilledRef.current = isLethal;
        npcSurvivedRef.current = !isLethal;
        // Por função quando ele sobrevive: assim valem as defesas do NPC
        // (aparo, esquiva, 1ª fase imune) que o execute ignora.
        setNpcHP(isLethal ? 0 : (hp) => Math.max(1, hp - damage));
        spawnDamageNumber(damage, main.x, main.y, "special");
        registerHitRef.current?.(damage);
        // O execute não tem conta de dano para a armadura reduzir, mas a
        // varredura já declara o HP máximo como dano — é esse número que
        // alimenta o combo. A cura lê o mesmo valor para não divergir do que
        // o resto da batalha contabiliza como dano causado.
        applyVampirism({
          damage,
          source: "other",
          vampirism,
          playerMaxHp,
          setPlayerHP,
        });
        if (isLethal) registerDisintegration({
          id: "main",
          npcType: mainNpcTypeRef.current,
          state: main.state,
          npcPhase: mainNpcPhaseRef.current,
          isAlfa: isAlfaRef.current,
          x: main.x,
          y: main.y,
          direction: sweep.direction,
          startedAt: Date.now(),
        });
        main.updateNpc({ state: "hit", hidden: isLethal });
      }

      // Summons inimigos: removidos (com recompensa rare) no toque — o visual
      // da morte passa a ser o corte em duas metades.
      const killedIds = killedSummonIdsRef.current;
      let changed = false;
      let killed = false;
      const nextSummons = summonsRef.current.map((s) => {
        if (s.isDying || killedIds.has(s.id)) return s;
        if (!hasCrossed(s.x, sweep, frontX)) return s;
        killedIds.add(s.id);
        changed = true;
        killed = true;
        spawnDamageNumber(s.maxHp, s.x, s.y, "summon");
        registerHitRef.current?.(s.maxHp);
        applyVampirism({
          damage: s.maxHp,
          source: "other",
          vampirism,
          playerMaxHp,
          setPlayerHP,
        });
        registerDisintegration({
          id: s.id,
          npcType: s.npcType,
          state: s.state,
          npcPhase: 1,
          isAlfa: false,
          x: s.x,
          y: s.y,
          direction: sweep.direction,
          startedAt: Date.now(),
        });
        return null;
      });
      if (changed) {
        setSummons(nextSummons.filter((s): s is SummonedNpc => s != null));
      }
      if (killed) {
        giveSummonRewards("rare");
      }

      // Projéteis inimigos: a varredura desintegra o que a frente alcança (mesmo
      // critério X-only do NPC). O número de dano mostra o HP integral do
      // projétil, como no NPC/summon; `registerHit` fica de fora para o combo não
      // contar a destruction de um prato como dano do jogador.
      const disintegrated = disintegratedProjectileIdsRef.current;
      const crossedProjectiles = projectilesRef.current.filter(
        (p) => !disintegrated.has(p.id) && hasCrossed(p.x, sweep, frontX),
      );
      if (crossedProjectiles.length > 0) {
        const ids = new Set(crossedProjectiles.map((p) => p.id));
        for (const id of ids) disintegrated.add(id);
        setProjectiles((prev) => prev.filter((p) => !ids.has(p.id)));
        for (const p of crossedProjectiles) {
          const point = getProjectileCenter(p);
          spawnDamageNumber(p.hp, point.x, point.y, "special");
        }
      }
    },
    [
      giveSummonRewards,
      hasCrossed,
      isAlfaRef,
      mainNpcPhaseRef,
      mainNpcTypeRef,
      mainNpcClassRef,
      npcHPRef,
      npcMaxHpRef,
      npcRef,
      playerMaxHp,
      projectilesRef,
      registerDisintegration,
      registerHitRef,
      setNpcHP,
      setPlayerHP,
      setProjectiles,
      setSummons,
      spawnDamageNumber,
      summonsRef,
      sweepRef,
      vampirism,
    ],
  );

  const applyKillAtRef = useLatestRef(applyKillAt);

  const tickRef = useLatestRef(
    useCallback(() => {
      // Pausa (menu aberto): a frente congela no lugar; o tempo parado é
      // devolvido por `useMenuPauseShift` quando o jogador despausa.
      if (isMenuOpenRef.current) return;

      // varredura já chegou na outra ponta: falta só o corte dos alvos terminar.
      if (sweepEndedRef.current) {
        if (pendingDisintegrationsRef.current === 0) {
          endDomainRef.current();
        }
        return;
      }

      const sweep = sweepRef.current;
      if (!sweep) return;

      const elapsed = Date.now() - sweepStartRef.current;
      const direction = sweep.direction === "right" ? 1 : -1;
      const frontX = Math.max(
        Math.min(
          sweep.fromX + direction * DOMAIN_EXPANSION_SWEEP_SPEED * elapsed,
          Math.max(sweep.fromX, sweep.toX),
        ),
        Math.min(sweep.fromX, sweep.toX),
      );

      applyKillAtRef.current(frontX);

      const reachedEnd =
        (sweep.direction === "right" && frontX >= sweep.toX) ||
        (sweep.direction === "left" && frontX <= sweep.toX);

      if (reachedEnd) {
        sweepEndedRef.current = true;
        // Some o efeito visual da varredura; o mundo segue coberto pelo
        // overlay da expansão até a última desintegração acabar.
        setMugetsuSweep(null);
        if (pendingDisintegrationsRef.current === 0) {
          endDomainRef.current();
        }
        return;
      }

      setMugetsuSweep((prev) => (prev ? { ...prev, x: frontX } : prev));
    }, [applyKillAtRef, endDomainRef, isMenuOpenRef, sweepRef]),
  );

  const press = useCallback(() => {
    if (activeRef.current) return;
    if (!usableRef.current) return;

    activeRef.current = true;
    // O custo é a barra inteira: as 40 cargas somem no uso (sem cooldown).
    setDeliciaRef.current(0);
    // Regra de time: a Expansão de Domínio para o mundo inteiro. O player fica
    // de fora do `TimeKind` — o lock de ação dele é o `freezeActionsUntilRef`.
    timeRef.current = applyTime(
      timeRef.current,
      freezeWorldSpec(DOMAIN_EXPANSION_TIME_ID, DOMAIN_EXPANSION_TOTAL_MS),
    );
    freezeActionsUntilRef.current = Math.max(
      freezeActionsUntilRef.current,
      Date.now() + DOMAIN_EXPANSION_TOTAL_MS,
    );
    clearTimers();
    setMugetsuSweep(null);
    setMugetsuBlink(null);
    setDomainExpansionActive(true);
    setShattering(false);
    setDisintegrating([]);
    npcKilledRef.current = false;
    npcSurvivedRef.current = false;
    killedSummonIdsRef.current.clear();
    disintegratedProjectileIdsRef.current.clear();
    completeFiredRef.current = false;
    endFiredRef.current = false;
    sweepEndedRef.current = false;
    pendingDisintegrationsRef.current = 0;

    // Teleporte para a ponta mais próxima: a varredura percorre o mapa inteiro.
    const p = playerRef.current;
    const midX = (BATTLE_LIMITS.minX + BATTLE_LIMITS.maxX) / 2;
    const fromX = p.x < midX ? BATTLE_LIMITS.minX : BATTLE_LIMITS.maxX;
    const toX =
      fromX === BATTLE_LIMITS.minX ? BATTLE_LIMITS.maxX : BATTLE_LIMITS.minX;
    const sweepDirection: "left" | "right" =
      fromX === BATTLE_LIMITS.minX ? "right" : "left";

    startSpecialIntro("marshadow", () => {}, "domainExpansion");

    const mugetsuAt = DOMAIN_EXPANSION_PRE_MS;
    const sweepAt = mugetsuAt + DOMAIN_EXPANSION_MUGETSU_MS;

    // A linha do tempo roda em timers pausáveis: com o menu aberto ela congela
    // (cada um com o tempo restante exato) e continua de onde parou no unpause.
    timers.schedule(() => {
      if (shouldCancelRef.current()) {
        cleanupRef.current();
        return;
      }
      setPlayer((pp) =>
        pp.mode !== "battle" ? pp : { ...pp, state: "preMugetsu" },
      );
      setMugetsuBlink("out");
      playSoundRef.current("preAtomic");
    }, 0);

    // Teleporte para a ponta mais próxima no meio do blink + blink de chegada.
    timers.schedule(() => {
      if (shouldCancelRef.current()) {
        cleanupRef.current();
        return;
      }
      setPlayer((pp) =>
        pp.mode !== "battle"
          ? pp
          : {
              ...pp,
              x: fromX,
              battleDirection: sweepDirection,
            },
      );
      setMugetsuBlink("in");
    }, DOMAIN_EXPANSION_BLINK_OUT_MS);

    timers.schedule(() => {
      if (shouldCancelRef.current()) {
        cleanupRef.current();
        return;
      }
      setMugetsuBlink(null);
    }, DOMAIN_EXPANSION_BLINK_OUT_MS + DOMAIN_EXPANSION_BLINK_IN_MS);

    // Pico: sprite mugetsu.webp + som dedicado.
    timers.schedule(() => {
      if (shouldCancelRef.current()) {
        cleanupRef.current();
        return;
      }
      setPlayer((pp) =>
        pp.mode !== "battle" ? pp : { ...pp, state: "mugetsu" },
      );
      playSoundRef.current("mugetsu");
    }, mugetsuAt);

    // Criação do mugetsuEffect: a partir daqui a câmera segue a varredura,
    // o jogador volta ao preMugetsu.webp e o isEnding bloqueia o lifecycle.
    timers.schedule(() => {
      if (shouldCancelRef.current()) {
        cleanupRef.current();
        return;
      }
      battleEndedRef.current = true;
      setPlayer((pp) =>
        pp.mode !== "battle" ? pp : { ...pp, state: "preMugetsu" },
      );
      setMugetsuSweep({
        x: fromX,
        fromX,
        toX,
        direction: sweepDirection,
        y: p.y,
      });
      sweepStartRef.current = Date.now();
      playSoundRef.current("chargeAttack");
      clearTimer();
      tickTimerRef.current = setGameInterval(tickRef.current, 16);
    }, sweepAt);

    // O watchdog também fica com handle próprio: a quebra do vidro precisa
    // cancelá-lo (ele encerraria a habilidade com o vidro ainda em cena).
    capHandleRef.current = timers.schedule(
      () => cleanupRef.current(),
      DOMAIN_EXPANSION_TOTAL_MS,
    );
  }, [
    battleEndedRef,
    clearTimer,
    cleanupRef,
    clearTimers,
    freezeActionsUntilRef,
    playSoundRef,
    playerRef,
    setPlayer,
    setDeliciaRef,
    shouldCancelRef,
    startSpecialIntro,
    timeRef,
    tickRef,
    timers,
    usableRef,
  ]);

  useEffect(() => {
    return () => {
      clearTimers();
      clearTimer();
      activeRef.current = false;
    };
  }, [clearTimer, clearTimers]);

  return {
    mugetsuSweep,
    domainExpansionActive,
    shattering,
    mugetsuBlink,
    disintegrating,
    press,
    usable,
  };
}
