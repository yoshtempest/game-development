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

const CHALLENGE_WINDOW_MS = 900;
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
  const startTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const endTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resolveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastMashSentAtRef = useRef(0);
  const pendingWinnerPressRef = useRef(false);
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
    if (startTimerRef.current) clearTimeout(startTimerRef.current);
    if (endTimerRef.current) clearTimeout(endTimerRef.current);
    if (resolveTimerRef.current) clearTimeout(resolveTimerRef.current);
    challengeTimerRef.current = null;
    startTimerRef.current = null;
    endTimerRef.current = null;
    resolveTimerRef.current = null;
  }, []);

  const reset = useCallback(() => {
    clearTimers();
    setPendingChallenge(null);
    finalScoresRef.current = { me: null, opponent: null };
    lastMashSentAtRef.current = 0;
    pendingWinnerPressRef.current = false;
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
      setState(IDLE);

      if (!enabledRef.current) return;
      if (winnerId === playerId) {
        // Vencedor ativa o próprio domínio. Força carga cheia; o efeito dispara o press.
        setChargesRef.current(maxChargesRef.current);
        pendingWinnerPressRef.current = true;
        return;
      }
      // Perdedor perde as cargas e não ativa.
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
        // Oponente não aceitou: ativa o domínio do desafiante normalmente.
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
    [playerId, rawPressRef, reset, stateRef],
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
      const left = pending.side.playerId < mySide.playerId ? pending.side : mySide;
      const right = pending.side.playerId < mySide.playerId ? mySide : pending.side;
      const startAt = Date.now() + START_DELAY_MS;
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
        startAt,
      });
      beginActive({
        clashId: pending.clashId,
        round: pending.round,
        initiatorId: pending.initiatorId,
        left,
        right,
        startAt,
      });
    },
    [beginActive, localRef, opponentIdRef, playerId, send],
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
      const initiatorId = typeof msg.initiatorId === "string" ? msg.initiatorId : typeof msg.from === "string" ? msg.from : null;
      if (!initiatorId) return;
      // Ignora se já existe clash/challenge local.
      const phase = stateRef.current.phase;
      if (phase === "active" || phase === "resolving" || phase === "challenging") return;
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
      if (!initiatorId) return;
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
      const startAt = Number(msg.startAt);
      beginActive({
        clashId: String(msg.clashId),
        round: Number(msg.round),
        initiatorId,
        left,
        right,
        startAt: Number.isFinite(startAt) ? startAt : Date.now() + START_DELAY_MS,
      });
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
      offMash();
      offFinal();
    };
  }, [
    beginActive,
    enabled,
    finishResolve,
    fromOpponent,
    isCurrentClash,
    localRef,
    matchPhaseRef,
    opponentId,
    playerId,
    roundRef,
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

  // Vencedor do clash: espera a carga cheia propagar antes de pressionar.
  useEffect(() => {
    if (!pendingWinnerPressRef.current) return;
    if (!enabled) return;
    if (charges < maxCharges) return;
    pendingWinnerPressRef.current = false;
    rawPressRef.current();
  }, [charges, enabled, maxCharges, rawPressRef]);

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
