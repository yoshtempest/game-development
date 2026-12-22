import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import type { BattleSocketMessage } from "@/hooks/useBattleSocket";
import type { PvpPhase } from "@/hooks/battle/pvp/usePvpMatch";

type Subscribe = (
  type: string,
  listener: (msg: BattleSocketMessage) => void,
) => () => void;

export type DomainClashPhase = "idle" | "challenging" | "active" | "resolving";

export type DomainClashSide = {
  playerId: string;
  character: string;
  art: string | null;
  name: string;
  accent: string;
};

export type DomainClashState = {
  phase: DomainClashPhase;
  clashId: string | null;
  round: number;
  initiatorId: string | null;
  left: DomainClashSide | null;
  right: DomainClashSide | null;
  myScore: number;
  opponentScore: number;
  endsAt: number | null;
  winnerId: string | null;
};

type Props = {
  enabled: boolean;
  playerId: string;
  opponentId: string | null;
  round: number;
  matchPhase: PvpPhase;
  send: (msg: BattleSocketMessage) => void;
  subscribe: Subscribe;
  charges: number;
  maxCharges: number;
  setCharges: (value: number | ((current: number) => number)) => void;
  rawPress: () => void;
  rawUsable: boolean;
  local: {
    character: string;
    art: string | null;
    name: string;
    accent: string;
  };
  /** Encerrar/pausar durante transições de round/fim. */
  paused?: boolean;
};

// Janela para o oponente aceitar o desafio. Precisa cobrir reação humana +
// latência de rede; curta demais faz o iniciador ativar domínio sozinho e o
// aceitante ficar travado em clash sem o outro lado ver (bug reportado).
const CHALLENGE_WINDOW_MS = 4000;
export const DOMAIN_CLASH_MS = 10_000;
const START_DELAY_MS = 350;
const RESOLVE_GRACE_MS = 700;
const MASH_SEND_MS = 80;
export const DOMAIN_CLASH_MIN_RATIO = 0.7;

function clampScore(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(9999, Math.floor(n));
}

function canAcceptClash(charges: number, maxCharges: number): boolean {
  if (maxCharges <= 0) return false;
  return charges >= Math.ceil(maxCharges * DOMAIN_CLASH_MIN_RATIO);
}

function makeClashId(round: number, playerId: string): string {
  return `${round}:${playerId}:${Date.now()}`;
}

function pickWinner(
  initiatorId: string,
  left: DomainClashSide,
  right: DomainClashSide,
  leftScore: number,
  rightScore: number,
): string {
  if (leftScore === rightScore) return initiatorId;
  return leftScore > rightScore ? left.playerId : right.playerId;
}

const IDLE: DomainClashState = {
  phase: "idle",
  clashId: null,
  round: 0,
  initiatorId: null,
  left: null,
  right: null,
  myScore: 0,
  opponentScore: 0,
  endsAt: null,
  winnerId: null,
};

export function usePvpDomainClash({
  enabled,
  playerId,
  opponentId,
  round,
  matchPhase,
  send,
  subscribe,
  charges,
  maxCharges,
  setCharges,
  rawPress,
  rawUsable,
  local,
  paused = false,
}: Props) {
  const [state, setState] = useState<DomainClashState>(IDLE);
  const stateRef = useLatestRef(state);
  const roundRef = useLatestRef(round);
  const matchPhaseRef = useLatestRef(matchPhase);
  const enabledRef = useLatestRef(enabled);
  const opponentIdRef = useLatestRef(opponentId);
  const chargesRef = useLatestRef(charges);
  const maxChargesRef = useLatestRef(maxCharges);
  const setChargesRef = useLatestRef(setCharges);
  const rawPressRef = useLatestRef(rawPress);
  const rawUsableRef = useLatestRef(rawUsable);
  const localRef = useLatestRef(local);
  const pausedRef = useLatestRef(paused);

  const challengeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const endTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resolveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastMashSentAtRef = useRef(0);
  // State (não ref): se o vencedor já estava com a barra cheia, `setCharges`
  // não muda o valor e o efeito de press precisaria de outro motivo pra rodar.
  const [winnerPressPending, setWinnerPressPending] = useState(false);
  // Desafio aceito localmente, aguardando o "start" do iniciador. O aceite não
  // abre o mash sozinho: se o iniciador já tiver expirado, só um lado veria o
  // botão (bug reportado).
  const acceptedChallengeRef = useRef<{
    clashId: string;
    round: number;
    initiatorId: string;
    side: DomainClashSide;
  } | null>(null);
  const [pendingChallenge, setPendingChallenge] = useState<{
    clashId: string;
    round: number;
    initiatorId: string;
    side: DomainClashSide;
  } | null>(null);
  const pendingRequestRef = useLatestRef(pendingChallenge);
  const finalScoresRef = useRef<{ me: number | null; opponent: number | null }>({
    me: null,
    opponent: null,
  });

  const clearTimers = useCallback(() => {
    if (challengeTimerRef.current) clearTimeout(challengeTimerRef.current);
    if (endTimerRef.current) clearTimeout(endTimerRef.current);
    if (resolveTimerRef.current) clearTimeout(resolveTimerRef.current);
    challengeTimerRef.current = null;
    endTimerRef.current = null;
    resolveTimerRef.current = null;
  }, []);

  const reset = useCallback(() => {
    clearTimers();
    setPendingChallenge(null);
    finalScoresRef.current = { me: null, opponent: null };
    lastMashSentAtRef.current = 0;
    setWinnerPressPending(false);
    acceptedChallengeRef.current = null;
    setState(IDLE);
  }, [clearTimers]);

  useEffect(() => reset, [reset]);

  const fromOpponent = useCallback(
    (msg: BattleSocketMessage) =>
      msg.from === opponentIdRef.current && msg.to === playerId,
    [opponentIdRef, playerId],
  );

  const isCurrentClash = useCallback(
    (msg: BattleSocketMessage) => {
      const current = stateRef.current;
      if (current.phase === "idle" || !current.clashId) return false;
      return msg.clashId === current.clashId && Number(msg.round) === current.round;
    },
    [stateRef],
  );

  const activateWinner = useCallback(
    (winnerId: string) => {
      clearTimers();
      setPendingChallenge(null);
      finalScoresRef.current = { me: null, opponent: null };
      acceptedChallengeRef.current = null;
      setState(IDLE);

      if (!enabledRef.current) return;
      if (winnerId === playerId) {
        // Vencedor ativa o próprio domínio. Força carga cheia; o state de
        // pending garante o press mesmo quando a carga já estava no máximo.
        setChargesRef.current(maxChargesRef.current);
        setWinnerPressPending(true);
        return;
      }
      // Perdedor perde as cargas e não ativa.
      setWinnerPressPending(false);
      setChargesRef.current(0);
    },
    [clearTimers, enabledRef, maxChargesRef, playerId, setChargesRef],
  );

  const finishResolve = useCallback(() => {
    const current = stateRef.current;
    if (current.phase !== "active" && current.phase !== "resolving") return;
    if (!current.clashId || !current.initiatorId || !current.left || !current.right) return;

    const finals = finalScoresRef.current;
    const leftIsMe = current.left.playerId === playerId;
    const myScore = finals.me ?? current.myScore;
    const opponentScore = finals.opponent ?? current.opponentScore;
    const leftScore = leftIsMe ? myScore : opponentScore;
    const rightScore = leftIsMe ? opponentScore : myScore;
    const winnerId = pickWinner(
      current.initiatorId,
      current.left,
      current.right,
      leftScore,
      rightScore,
    );

    setState((prev) => ({ ...prev, winnerId, myScore, opponentScore }));
    activateWinner(winnerId);
  }, [activateWinner, playerId, stateRef]);

  const scheduleResolve = useCallback(
    (endsAt: number) => {
      if (endTimerRef.current) clearTimeout(endTimerRef.current);
      if (resolveTimerRef.current) clearTimeout(resolveTimerRef.current);
      const wait = Math.max(0, endsAt - Date.now());
      endTimerRef.current = setTimeout(() => {
        endTimerRef.current = null;
        const current = stateRef.current;
        if (current.phase !== "active") return;
        setState((prev) => (prev.phase === "active" ? { ...prev, phase: "resolving" } : prev));
        const opp = opponentIdRef.current;
        if (opp && current.clashId) {
          send({
            type: "pvpDomainClashFinal",
            to: opp,
            round: current.round,
            clashId: current.clashId,
            count: current.myScore,
          });
        }
        finalScoresRef.current.me = current.myScore;
        if (finalScoresRef.current.opponent != null) {
          finishResolve();
          return;
        }
        resolveTimerRef.current = setTimeout(() => {
          resolveTimerRef.current = null;
          finishResolve();
        }, RESOLVE_GRACE_MS);
      }, wait);
    },
    [finishResolve, opponentIdRef, send, stateRef],
  );

  const beginActive = useCallback(
    (clash: {
      clashId: string;
      round: number;
      initiatorId: string;
      left: DomainClashSide;
      right: DomainClashSide;
      startAt: number;
    }) => {
      clearTimers();
      setPendingChallenge(null);
      finalScoresRef.current = { me: null, opponent: null };
      lastMashSentAtRef.current = 0;
      acceptedChallengeRef.current = null;
      setWinnerPressPending(false);
      setState({
        phase: "active",
        clashId: clash.clashId,
        round: clash.round,
        initiatorId: clash.initiatorId,
        left: clash.left,
        right: clash.right,
        myScore: 0,
        opponentScore: 0,
        endsAt: clash.startAt + DOMAIN_CLASH_MS,
        winnerId: null,
      });
      scheduleResolve(clash.startAt + DOMAIN_CLASH_MS);
    },
    [clearTimers, scheduleResolve],
  );

  const startChallengeWindow = useCallback(
    (clashId: string, clashRound: number) => {
      if (challengeTimerRef.current) clearTimeout(challengeTimerRef.current);
      challengeTimerRef.current = setTimeout(() => {
        challengeTimerRef.current = null;
        const current = stateRef.current;
        if (current.phase !== "challenging" || current.clashId !== clashId) return;
        // Oponente não aceitou: avisa para ele não abrir um clash sozinho e
        // ativa o domínio do desafiante normalmente.
        const opp = opponentIdRef.current;
        if (opp) {
          send({
            type: "pvpDomainClashAbort",
            to: opp,
            round: clashRound,
            clashId,
          });
        }
        reset();
        rawPressRef.current();
      }, CHALLENGE_WINDOW_MS);
      setState((prev) => ({
        ...prev,
        phase: "challenging",
        clashId,
        round: clashRound,
        initiatorId: playerId,
      }));
    },
    [opponentIdRef, playerId, rawPressRef, reset, send, stateRef],
  );

  const acceptPending = useCallback(
    (pending: { clashId: string; round: number; initiatorId: string; side: DomainClashSide }) => {
      const opp = opponentIdRef.current;
      if (!opp) return;
      const mySide: DomainClashSide = {
        playerId,
        character: localRef.current.character,
        art: localRef.current.art,
        name: localRef.current.name,
        accent: localRef.current.accent,
      };
      // Fica em "challenging" até o iniciador confirmar com o start. Assim os
      // dois lados abrem o mash no mesmo instante; nenhum abre sozinho.
      acceptedChallengeRef.current = {
        clashId: pending.clashId,
        round: pending.round,
        initiatorId: pending.initiatorId,
        side: pending.side,
      };
      // Se o iniciador não confirmar (queda/latência), não deixa o aceitante
      // preso num estado em que o domínio fica inutilizável.
      if (challengeTimerRef.current) clearTimeout(challengeTimerRef.current);
      challengeTimerRef.current = setTimeout(() => {
        challengeTimerRef.current = null;
        const waiting = acceptedChallengeRef.current;
        if (
          !waiting ||
          waiting.clashId !== pending.clashId ||
          waiting.round !== pending.round
        ) {
          return;
        }
        reset();
      }, CHALLENGE_WINDOW_MS);
      setState({
        ...IDLE,
        phase: "challenging",
        clashId: pending.clashId,
        round: pending.round,
        initiatorId: pending.initiatorId,
      });
      send({
        type: "pvpDomainClashAccept",
        to: opp,
        round: pending.round,
        clashId: pending.clashId,
        acceptorId: playerId,
        character: mySide.character,
        art: mySide.art,
        name: mySide.name,
        accent: mySide.accent,
      });
    },
    [localRef, opponentIdRef, playerId, reset, send],
  );

  // Mensagens do oponente.
  useEffect(() => {
    if (!enabled || !opponentId) return;

    const offRequest = subscribe("pvpDomainClashRequest", (msg) => {
      if (!fromOpponent(msg)) return;
      if (matchPhaseRef.current !== "fighting") return;
      const msgRound = Number(msg.round);
      if (msgRound !== roundRef.current) return;
      if (typeof msg.clashId !== "string") return;
      const initiatorId =
        typeof msg.initiatorId === "string"
          ? msg.initiatorId
          : typeof msg.from === "string"
            ? msg.from
            : null;
      if (!initiatorId) return;
      // Ignora se já existe clash/challenge local.
      const phase = stateRef.current.phase;
      if (phase === "active" || phase === "resolving" || phase === "challenging") return;

      // Sem carga suficiente para disputar: não mostra o card e libera o domínio
      // do iniciador imediatamente (evita espera inútil de timeout).
      if (!canAcceptClash(chargesRef.current, maxChargesRef.current)) {
        const opp = opponentIdRef.current;
        if (opp) {
          send({
            type: "pvpDomainClashAbort",
            to: opp,
            round: msgRound,
            clashId: msg.clashId,
          });
        }
        return;
      }

      if (challengeTimerRef.current) clearTimeout(challengeTimerRef.current);
      challengeTimerRef.current = setTimeout(() => {
        challengeTimerRef.current = null;
        setPendingChallenge((prev) =>
          prev?.clashId === msg.clashId ? null : prev,
        );
      }, CHALLENGE_WINDOW_MS + 1_000);
      setPendingChallenge({
        clashId: msg.clashId,
        round: msgRound,
        initiatorId,
        side: {
          playerId: initiatorId,
          character: typeof msg.character === "string" ? msg.character : "drika",
          art: typeof msg.art === "string" ? msg.art : null,
          name: typeof msg.name === "string" ? msg.name : "Domínio",
          accent: typeof msg.accent === "string" ? msg.accent : "#fff",
        },
      });
    });

    const offAccept = subscribe("pvpDomainClashAccept", (msg) => {
      if (!fromOpponent(msg)) return;
      if (!isCurrentClash(msg)) return;
      if (stateRef.current.phase !== "challenging") return;
      const initiatorId = stateRef.current.initiatorId;
      if (!initiatorId || !opponentId) return;
      const mySide: DomainClashSide = {
        playerId,
        character: localRef.current.character,
        art: localRef.current.art,
        name: localRef.current.name,
        accent: localRef.current.accent,
      };
      const oppSide: DomainClashSide = {
        playerId: opponentId,
        character: typeof msg.character === "string" ? msg.character : "drika",
        art: typeof msg.art === "string" ? msg.art : null,
        name: typeof msg.name === "string" ? msg.name : "Domínio",
        accent: typeof msg.accent === "string" ? msg.accent : "#fff",
      };
      const left = mySide.playerId < oppSide.playerId ? mySide : oppSide;
      const right = mySide.playerId < oppSide.playerId ? oppSide : mySide;
      const startAt = Date.now() + START_DELAY_MS;
      // O iniciador é a autoridade: confirma o start (com o mesmo instante nos
      // dois lados) antes de abrir o mash.
      send({
        type: "pvpDomainClashStart",
        to: opponentId,
        round: Number(msg.round),
        clashId: String(msg.clashId),
        startAt,
      });
      beginActive({
        clashId: String(msg.clashId),
        round: Number(msg.round),
        initiatorId,
        left,
        right,
        startAt,
      });
    });

    const offStart = subscribe("pvpDomainClashStart", (msg) => {
      if (!fromOpponent(msg)) return;
      const accepted = acceptedChallengeRef.current;
      if (!accepted) return;
      if (
        msg.clashId !== accepted.clashId ||
        Number(msg.round) !== accepted.round
      ) {
        return;
      }
      const mySide: DomainClashSide = {
        playerId,
        character: localRef.current.character,
        art: localRef.current.art,
        name: localRef.current.name,
        accent: localRef.current.accent,
      };
      const oppSide = accepted.side;
      const left = mySide.playerId < oppSide.playerId ? mySide : oppSide;
      const right = mySide.playerId < oppSide.playerId ? oppSide : mySide;
      const startAt = Number(msg.startAt);
      beginActive({
        clashId: accepted.clashId,
        round: accepted.round,
        initiatorId: accepted.initiatorId,
        left,
        right,
        startAt: Number.isFinite(startAt) ? startAt : Date.now() + START_DELAY_MS,
      });
    });

    const offAbort = subscribe("pvpDomainClashAbort", (msg) => {
      if (!fromOpponent(msg)) return;
      if (typeof msg.clashId !== "string") return;
      const msgRound = Number(msg.round);
      const current = stateRef.current;
      const accepted = acceptedChallengeRef.current;
      const pending = pendingRequestRef.current;
      const matchesCurrent =
        current.phase === "challenging" &&
        current.clashId === msg.clashId &&
        current.round === msgRound;
      const matchesAccepted =
        accepted?.clashId === msg.clashId && accepted.round === msgRound;
      const matchesPending =
        pending?.clashId === msg.clashId && pending.round === msgRound;
      if (!matchesCurrent && !matchesAccepted && !matchesPending) return;

      const iAmInitiatorWaiting =
        matchesCurrent && current.initiatorId === playerId;
      reset();
      // Se eu desafiei e o oponente abortou (sem carga para aceitar/recusou),
      // o domínio do desafiante deve ativar normalmente.
      if (iAmInitiatorWaiting) {
        rawPressRef.current();
      }
    });

    const offMash = subscribe("pvpDomainClashMash", (msg) => {
      if (!fromOpponent(msg)) return;
      if (!isCurrentClash(msg)) return;
      if (stateRef.current.phase !== "active") return;
      const count = clampScore(msg.count);
      finalScoresRef.current.opponent = Math.max(
        finalScoresRef.current.opponent ?? 0,
        count,
      );
      setState((prev) =>
        prev.phase === "active"
          ? { ...prev, opponentScore: Math.max(prev.opponentScore, count) }
          : prev,
      );
    });

    const offFinal = subscribe("pvpDomainClashFinal", (msg) => {
      if (!fromOpponent(msg)) return;
      if (!isCurrentClash(msg)) return;
      const count = clampScore(msg.count);
      finalScoresRef.current.opponent = count;
      setState((prev) =>
        prev.phase === "active" || prev.phase === "resolving"
          ? { ...prev, opponentScore: Math.max(prev.opponentScore, count) }
          : prev,
      );
      if (
        stateRef.current.phase === "resolving" &&
        finalScoresRef.current.me != null
      ) {
        finishResolve();
      }
    });

    return () => {
      offRequest();
      offAccept();
      offStart();
      offAbort();
      offMash();
      offFinal();
    };
  }, [
    beginActive,
    chargesRef,
    enabled,
    finishResolve,
    fromOpponent,
    isCurrentClash,
    localRef,
    matchPhaseRef,
    maxChargesRef,
    opponentId,
    opponentIdRef,
    pendingRequestRef,
    playerId,
    rawPressRef,
    reset,
    roundRef,
    send,
    stateRef,
    subscribe,
  ]);

  // Round/match mudou: clash não atravessa round.
  useEffect(() => {
    if (!enabled) {
      reset();
      return;
    }
    if (matchPhase !== "fighting" && stateRef.current.phase !== "idle") {
      reset();
    }
  }, [enabled, matchPhase, reset, round, stateRef]);

  // Vencedor do clash: espera a carga cheia (e o domínio ficar utilizável)
  // antes de pressionar. Não descarta o pedido se o jogador estiver no ar ou
  // sob um lock curto: o efeito tenta de novo quando `rawUsable` mudar.
  useEffect(() => {
    if (!winnerPressPending) return;
    if (!enabled) return;
    if (charges < maxCharges || !rawUsable) return;
    setWinnerPressPending(false);
    rawPressRef.current();
  }, [
    charges,
    enabled,
    maxCharges,
    rawPressRef,
    rawUsable,
    winnerPressPending,
  ]);

  const mash = useCallback(() => {
    const current = stateRef.current;
    if (!enabledRef.current || pausedRef.current) return;
    if (current.phase !== "active" || !current.clashId) return;
    const opp = opponentIdRef.current;
    if (!opp) return;
    const next = Math.min(9999, current.myScore + 1);
    finalScoresRef.current.me = next;
    setState((prev) => (prev.phase === "active" ? { ...prev, myScore: next } : prev));
    const now = Date.now();
    if (now - lastMashSentAtRef.current < MASH_SEND_MS) return;
    lastMashSentAtRef.current = now;
    send({
      type: "pvpDomainClashMash",
      to: opp,
      round: current.round,
      clashId: current.clashId,
      count: next,
    });
  }, [enabledRef, opponentIdRef, pausedRef, send, stateRef]);

  const requestOrAccept = useCallback(() => {
    if (!enabledRef.current || pausedRef.current) return;
    if (matchPhaseRef.current !== "fighting") return;
    const opp = opponentIdRef.current;
    if (!opp) return;

    const current = stateRef.current;
    if (current.phase === "active" || current.phase === "resolving") {
      mash();
      return;
    }

    const pending = pendingRequestRef.current;
    if (pending && pending.round === roundRef.current) {
      if (canAcceptClash(chargesRef.current, maxChargesRef.current)) {
        acceptPending(pending);
      }
      return;
    }

    if (current.phase === "challenging") return;

    // Só desafia se o domínio local estaria normalmente pronto.
    if (!rawUsableRef.current) {
      // Sem carga cheia não dá para desafiar; botão fica como feedback normal.
      rawPressRef.current();
      return;
    }

    const clashId = makeClashId(roundRef.current, playerId);
    const mySide: DomainClashSide = {
      playerId,
      character: localRef.current.character,
      art: localRef.current.art,
      name: localRef.current.name,
      accent: localRef.current.accent,
    };
    setPendingChallenge(null);
    setState({
      ...IDLE,
      phase: "challenging",
      clashId,
      round: roundRef.current,
      initiatorId: playerId,
    });
    send({
      type: "pvpDomainClashRequest",
      to: opp,
      round: roundRef.current,
      clashId,
      initiatorId: playerId,
      character: mySide.character,
      art: mySide.art,
      name: mySide.name,
      accent: mySide.accent,
    });
    startChallengeWindow(clashId, roundRef.current);
  }, [
    acceptPending,
    chargesRef,
    enabledRef,
    localRef,
    mash,
    matchPhaseRef,
    maxChargesRef,
    opponentIdRef,
    pausedRef,
    pendingRequestRef,
    playerId,
    rawPressRef,
    rawUsableRef,
    roundRef,
    send,
    startChallengeWindow,
    stateRef,
  ]);

  const pendingIncoming =
    pendingChallenge &&
    pendingChallenge.round === round &&
    state.phase !== "active" &&
    state.phase !== "resolving"
      ? pendingChallenge
      : null;

  const canAcceptPending = Boolean(
    enabled &&
      pendingIncoming &&
      matchPhase === "fighting" &&
      canAcceptClash(charges, maxCharges),
  );

  const domainPress = useCallback(() => {
    if (!enabled) {
      rawPressRef.current();
      return;
    }
    requestOrAccept();
  }, [enabled, rawPressRef, requestOrAccept]);

  const domainUsable = useMemo(() => {
    if (!enabled) return rawUsable;
    if (state.phase === "active") return true;
    if (state.phase === "resolving" || state.phase === "challenging") return false;
    if (canAcceptPending) return true;
    return rawUsable;
  }, [canAcceptPending, enabled, rawUsable, state.phase]);

  return {
    state,
    mash,
    domainPress,
    domainUsable,
    clashActive: state.phase === "active",
    canAcceptPending,
    pendingIncoming,
  };
}
