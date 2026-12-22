import { useCallback, useRef, useState } from "react";

import { YraConstants } from "@/data/characters/yra/seals";
import { useLatestRef } from "@/hooks/useLatestRef";
import { usePortalTravel } from "@/legacy/babidiPortals/hooks/portalTravel/usePortalTravel";
import { usePortalLocks } from "@/legacy/babidiPortals/hooks/usePortalLocks";
import { BabidiPortalConstants } from "@/legacy/babidiPortals/constants";
import { overlapsPortal } from "@/legacy/babidiPortals/gameRules/portalGeometry";
import {
  buildTravelLockSpec,
  projectileWarpKey,
} from "@/legacy/babidiPortals/gameRules/portalWarpRules";
import type { BabidiPortal } from "@/legacy/babidiPortals/types";
import type { YraPortalsProps } from "./types";

/**
 * Portais da Yra: a travessia dos antigos portais do Babidi, sem a parte de
 * escolher tipo e posição — o dela abre em pé, onde ela está.
 *
 * O tick é do `useYraSeals`, para portal e magia pararem juntos na pausa.
 */
export function useYraPortals({
  player,
  setPlayer,
  npc,
  summons,
  setSummons,
  allies,
  setAllies,
  pet,
  setPet,
  obstacles,
  timeRef,
  freezeActionsUntilRef,
  playSound,
  playerHP,
  playerMaxHp,
  setPlayerHP,
  spawnDamageNumber,
}: YraPortalsProps) {
  const [portals, setPortals] = useState<readonly BabidiPortal[]>([]);
  const portalsRef = useRef<BabidiPortal[]>([]);
  const nextIdRef = useRef(1);
  // Quem está aqui só volta a atravessar depois de sair dos dois portais.
  const disarmedRef = useRef<Set<string>>(new Set());
  const lockedRef = useRef(false);

  const { engageTravelLocks, releaseLocks } = usePortalLocks({
    timeRef,
    freezeActionsUntilRef,
  });

  /** Atravessar cura a Yra; caída ou com a vida cheia, não há o que curar. */
  function healOnTeleport({ x, y }: BabidiPortal) {
    if (playerHP <= 0 || playerHP >= playerMaxHp) return;
    const amount = Math.max(
      1,
      Math.round(playerMaxHp * YraConstants.PORTAL_HEAL_RATIO),
    );
    setPlayerHP((hp) => (hp <= 0 ? hp : Math.min(playerMaxHp, hp + amount)));
    spawnDamageNumber(amount, x, y - 40, "heal");
  }

  const travel = usePortalTravel({
    player,
    setPlayer,
    npc,
    summonsRef: useLatestRef(summons),
    alliesRef: useLatestRef(allies),
    petRef: useLatestRef(pet),
    setSummons,
    setAllies,
    setPet,
    portalsRef,
    disarmedRef,
    obstaclesRef: useLatestRef(obstacles ?? []),
    playSoundRef: useLatestRef(playSound),
    onPlayerTeleport: healOnTeleport,
  });

  const commit = useCallback((next: BabidiPortal[]) => {
    portalsRef.current = next;
    setPortals(next);
  }, []);

  /** Impede a travessia de alguém até ele sair das duas zonas. */
  function holdOut(key: string) {
    disarmedRef.current.add(key);
  }

  function open() {
    const { x, groundY: y } = player;
    const portal: BabidiPortal = {
      id: `yra-portal-${nextIdRef.current++}`,
      kind: "default",
      phase: "placed",
      x,
      y,
      startX: x,
      startY: y,
      targetX: x,
      targetY: y,
      startTime: Date.now(),
      cost: 0,
    };
    // O portal nasce em cima dela e de quem estiver colado: sem isto todos
    // seriam jogados para o outro lado no instante em que ele abre.
    holdOut("player");
    if (overlapsPortal(npc.x, npc.y, portal)) holdOut("npc");
    if (pet && overlapsPortal(pet.x, pet.y, portal)) holdOut("pet");
    for (const s of summons) {
      if (overlapsPortal(s.x, s.y, portal)) holdOut(`summon:${s.id}`);
    }
    for (const a of allies) {
      if (overlapsPortal(a.x, a.y, portal)) holdOut(`ally:${a.id}`);
    }
    commit([
      ...portalsRef.current.slice(1 - BabidiPortalConstants.MAX_PORTALS),
      portal,
    ]);
  }

  /**
   * Leva um ponto (lâmina, projétil) para o outro portal, na mesma altura em
   * relação ao chão. `null` = não atravessou.
   */
  function warpPoint(id: string, x: number, y: number) {
    const exit = travel.warpProjectile(id, x, y);
    if (!exit) return null;
    const source = portalsRef.current.find(
      (p) => p.x !== exit.x || p.y !== exit.y,
    );
    return { x: exit.x, y: exit.y + (y - (source?.y ?? exit.y)) };
  }

  function warpNpcProjectiles() {
    const moved = new Map<string, { dx: number; dy: number }>();
    for (const p of npc.projectiles) {
      // Chuva e fragmento cortado não viajam na horizontal.
      if (p.variant === "rain" || p.variant === "cut") continue;
      const exit = warpPoint(p.id, p.x, p.y);
      if (exit) moved.set(p.id, { dx: exit.x - p.x, dy: exit.y - p.y });
    }
    if (moved.size === 0) return;
    npc.setProjectiles((prev) =>
      prev.map((p) => {
        const shift = moved.get(p.id);
        if (!shift) return p;
        const x = p.x + shift.dx;
        const y = p.y + shift.dy;
        // A origem anda junto: o alcance do projétil é medido a partir dela.
        return "startX" in p
          ? {
              ...p,
              x,
              y,
              startX: p.startX + shift.dx,
              startY: p.startY + shift.dy,
            }
          : { ...p, x, y };
      }),
    );
  }

  function tick() {
    if (portalsRef.current.length < BabidiPortalConstants.MAX_PORTALS) return;
    const now = Date.now();
    travel.runTeleports(now);
    travel.updatePlayerTravel(now);
    travel.updateTravel();
    travel.updateLanding(now);
    warpNpcProjectiles();

    const falling = travel.travelRef.current;
    if (falling.length > 0) {
      lockedRef.current = true;
      engageTravelLocks(
        now,
        buildTravelLockSpec(falling, false, summons, allies),
      );
    } else if (lockedRef.current) {
      lockedRef.current = false;
      releaseLocks();
    }
  }

  function reset() {
    if (portalsRef.current.length === 0) return;
    commit([]);
    disarmedRef.current.clear();
    travel.resetTravel();
    if (lockedRef.current) {
      lockedRef.current = false;
      releaseLocks();
    }
  }

  /** Lâmina que nasce dentro de um portal sai por onde ela mirou. */
  function holdOutPoint(id: string, x: number, y: number) {
    if (portalsRef.current.some((p) => overlapsPortal(x, y, p))) {
      holdOut(projectileWarpKey(id));
    }
  }

  return { portals, open, tick, reset, holdOut, holdOutPoint, warpPoint };
}
