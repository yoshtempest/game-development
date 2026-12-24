import { useCallback, useEffect, useRef, useState } from "react";
import {
  isPredicting,
  measureVelocity,
  predictPosition,
  type NetPoint,
  type NetSample,
} from "@/gameRules/battle/net/prediction";
import type { BattleSnapshot } from "@/hooks/battle/useBattleSnapshot";

/** Erro acima disto é correção de estado, não movimento: teleporta o alvo. */
const SNAP_DISTANCE = 120;

/** Abaixo disto o alvo conta como alcançado e o RAF para (economiza renders). */
const SETTLE_DISTANCE = 0.5;

/** Constante de suavização (ms). Frame-rate independente, não lerp por frame. */
const SMOOTH_MS = 45;

/** Abaixo disto não vale re-renderizar (evita render por subpixel). */
const RENDER_EPSILON = 0.05;

type Point = NetPoint;

/** Último pacote de uma entidade e a velocidade medida contra o anterior. */
type Track = { sample: NetSample; velocity: NetPoint };

/** Pacote novo de posição. Sem entidade no pacote, o rastro se perde. */
function trackPoint(
  previous: Track | null,
  point: Point | undefined,
  at: number,
): Track | null {
  if (!point) return null;
  const sample = { x: point.x, y: point.y, at };
  return {
    sample,
    velocity: measureVelocity(previous?.sample ?? null, sample),
  };
}

function predictTrack(track: Track | null, point: Point, now: number): Point {
  return track ? predictPosition(track.sample, track.velocity, now) : point;
}

function isTrackMoving(track: Track | null, now: number): boolean {
  return track != null && isPredicting(track.sample, track.velocity, now);
}

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/**
 * Próximo ponto do alvo: suaviza por tempo e "teleporta" quando o desvio é
 * grande (correção de previsão/rollback do estado autoritativo do líder).
 */
function step(current: Point | undefined, target: Point, t: number): Point {
  const cx = current?.x ?? target.x;
  const cy = current?.y ?? target.y;
  if (Math.hypot(target.x - cx, target.y - cy) > SNAP_DISTANCE) {
    return { x: target.x, y: target.y };
  }
  return { x: lerp(cx, target.x, t), y: lerp(cy, target.y, t) };
}

function samePoint(a: Point | undefined, b: Point | undefined): boolean {
  if (!a || !b) return a === b;
  return (
    Math.abs(a.x - b.x) <= RENDER_EPSILON &&
    Math.abs(a.y - b.y) <= RENDER_EPSILON
  );
}

/**
 * Comparação barata do que o guest desenha. Projéteis entram pela quantidade:
 * são listas novas a cada pacote e, enquanto vazias, não justificam render.
 */
function sameSnapshot(a: BattleSnapshot | null, b: BattleSnapshot): boolean {
  if (!a) return false;
  return (
    samePoint(a.player, b.player) &&
    a.player?.hp === b.player?.hp &&
    a.player?.state === b.player?.state &&
    a.player?.direction === b.player?.direction &&
    a.player?.character === b.player?.character &&
    samePoint(a.npc, b.npc) &&
    a.npc?.hp === b.npc?.hp &&
    a.npc?.state === b.npc?.state &&
    a.npc?.direction === b.npc?.direction &&
    a.npc?.hidden === b.npc?.hidden &&
    a.npc?.phase === b.npc?.phase &&
    (a.npc?.projectiles?.length ?? 0) === (b.npc?.projectiles?.length ?? 0)
  );
}

/**
 * Interpola o snapshot autoritativo do líder no cliente guest.
 *
 * As posições (jogador e NPC) são suavizadas a cada frame com passo dependente
 * do tempo; os demais campos (HP, estado, fase, projéteis) vêm direto do
 * último pacote. Entre pacotes o alvo segue a velocidade medida por um instante
 * (`gameRules/battle/net/prediction`), senão o NPC anda aos soluços com rede
 * lenta. O RAF para assim que o alvo é alcançado — antes ele re-renderizava
 * a batalha inteira a 60 fps mesmo com todo mundo parado.
 */
export function useInterpolatedSnapshot(snapshot: BattleSnapshot | null) {
  const [interp, setInterp] = useState<BattleSnapshot | null>(snapshot);
  const targetRef = useRef<BattleSnapshot | null>(snapshot);
  const currentRef = useRef<BattleSnapshot | null>(snapshot);
  const rafRef = useRef(0);
  const lastTickRef = useRef(0);
  const playerTrackRef = useRef<Track | null>(null);
  const npcTrackRef = useRef<Track | null>(null);

  const tick = useCallback(function frame() {
    const target = targetRef.current;
    const current = currentRef.current;
    if (!target || !current) {
      rafRef.current = 0;
      return;
    }

    const now = performance.now();
    const previousTick = lastTickRef.current || now;
    const dt = Math.min(now - previousTick, 64);
    const t = 1 - Math.exp(-dt / SMOOTH_MS);
    lastTickRef.current = now;

    const playerTarget = target.player
      ? predictTrack(playerTrackRef.current, target.player, now)
      : null;
    const npcTarget = target.npc
      ? predictTrack(npcTrackRef.current, target.npc, now)
      : null;
    const playerNext = playerTarget
      ? step(current.player, playerTarget, t)
      : null;
    const npcNext = npcTarget ? step(current.npc, npcTarget, t) : null;

    const next: BattleSnapshot = {
      t: Date.now(),
      player: target.player
        ? {
            x: playerNext?.x ?? target.player.x,
            y: playerNext?.y ?? target.player.y,
            hp: target.player.hp,
            state: target.player.state,
            direction: target.player.direction,
            character: target.player.character,
          }
        : undefined,
      npc: target.npc
        ? {
            x: npcNext?.x ?? target.npc.x,
            y: npcNext?.y ?? target.npc.y,
            hp: target.npc.hp,
            state: target.npc.state,
            direction: target.npc.direction,
            hidden: target.npc.hidden,
            trait: target.npc.trait,
            phase: target.npc.phase,
            // Projéteis não são interpolados: o guest só desenha a lista
            // mais recente do líder.
            projectiles: target.npc.projectiles,
          }
        : undefined,
    };

    const moved =
      (playerNext != null &&
        current.player != null &&
        distance(playerNext, current.player) > RENDER_EPSILON) ||
      (npcNext != null &&
        current.npc != null &&
        distance(npcNext, current.npc) > RENDER_EPSILON);

    currentRef.current = next;
    if (moved) setInterp(next);

    const converged =
      (playerNext == null ||
        playerTarget == null ||
        distance(playerNext, playerTarget) <= SETTLE_DISTANCE) &&
      (npcNext == null ||
        npcTarget == null ||
        distance(npcNext, npcTarget) <= SETTLE_DISTANCE);

    const predicting =
      isTrackMoving(playerTrackRef.current, now) ||
      isTrackMoving(npcTrackRef.current, now);
    if (converged && !predicting) {
      rafRef.current = 0;
      return;
    }
    rafRef.current = requestAnimationFrame(frame);
  }, []);

  useEffect(() => {
    targetRef.current = snapshot;
    if (!snapshot) return;
    const now = performance.now();
    playerTrackRef.current = trackPoint(
      playerTrackRef.current,
      snapshot.player,
      now,
    );
    npcTrackRef.current = trackPoint(npcTrackRef.current, snapshot.npc, now);

    // Aplica já os campos não-posicionais (HP/estado/projéteis) do pacote novo;
    // a posição continua de onde estava e o RAF persegue o alvo.
    const current = currentRef.current;
    const merged: BattleSnapshot = {
      t: Date.now(),
      player: snapshot.player
        ? {
            x: current?.player?.x ?? snapshot.player.x,
            y: current?.player?.y ?? snapshot.player.y,
            hp: snapshot.player.hp,
            state: snapshot.player.state,
            direction: snapshot.player.direction,
            character: snapshot.player.character,
          }
        : undefined,
      npc: snapshot.npc
        ? {
            x: current?.npc?.x ?? snapshot.npc.x,
            y: current?.npc?.y ?? snapshot.npc.y,
            hp: snapshot.npc.hp,
            state: snapshot.npc.state,
            direction: snapshot.npc.direction,
            hidden: snapshot.npc.hidden,
            trait: snapshot.npc.trait,
            phase: snapshot.npc.phase,
            projectiles: snapshot.npc.projectiles,
          }
        : undefined,
    };
    currentRef.current = merged;
    if (!sameSnapshot(current, merged)) setInterp(merged);

    // Só liga o RAF se há deslocamento a perseguir; mudança só de HP/estado já
    // foi aplicada acima e não precisa de frames.
    const playerMotion =
      snapshot.player != null &&
      merged.player != null &&
      distance(merged.player, snapshot.player) > SETTLE_DISTANCE;
    const npcMotion =
      snapshot.npc != null &&
      merged.npc != null &&
      distance(merged.npc, snapshot.npc) > SETTLE_DISTANCE;

    const predicting =
      isTrackMoving(playerTrackRef.current, now) ||
      isTrackMoving(npcTrackRef.current, now);

    if ((playerMotion || npcMotion || predicting) && !rafRef.current) {
      lastTickRef.current = now;
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [snapshot, tick]);

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    },
    [],
  );

  return interp;
}
