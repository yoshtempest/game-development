import type { RefObject } from "react";
import {
  pickProjectileWarp,
  pickWarpDecision,
  projectileWarpKey,
} from "@/legacy/babidiPortals/gameRules/portalWarpRules";
import type { BabidiPortal, BabidiPortalKind } from "@/legacy/babidiPortals/types";
import type { PortalWarp } from "@/legacy/babidiPortals/portals";

/**
 * Seleção de warp com armado/desarmado. Fica fora do hook porque só lê refs e
 * não toca estado do React: a decisão continua inteiramente nas regras puras.
 */

/** Decide a travessia de uma entidade, cuidando do "armado/desarmado". */
export function selectEntityWarp(
  id: string,
  x: number,
  feetY: number,
  portalsRef: RefObject<BabidiPortal[]>,
  disarmedRef: RefObject<Set<string>>,
): PortalWarp | null {
  const result = pickWarpDecision(
    id,
    x,
    feetY,
    portalsRef.current,
    disarmedRef.current,
  );

  if (result.kind === "disarm") {
    disarmedRef.current.delete(id);
    return null;
  }

  if (result.kind === "arm") {
    disarmedRef.current.add(id);
    return result.warp;
  }

  return null;
}

/** Warp de projétil: devolve a saída e marca o projétil como desarmado. */
export function selectProjectileWarp(
  id: string,
  x: number,
  y: number,
  portalsRef: RefObject<BabidiPortal[]>,
  disarmedRef: RefObject<Set<string>>,
): { x: number; y: number; kind: BabidiPortalKind } | null {
  const key = projectileWarpKey(id);
  const result = pickProjectileWarp(
    id,
    x,
    y,
    portalsRef.current,
    disarmedRef.current,
  );

  if (result.kind === "disarm") {
    disarmedRef.current.delete(key);
    return null;
  }

  if (result.kind === "warp") {
    disarmedRef.current.add(key);
    return { x: result.dest.x, y: result.dest.y, kind: result.dest.kind };
  }

  return null;
}
