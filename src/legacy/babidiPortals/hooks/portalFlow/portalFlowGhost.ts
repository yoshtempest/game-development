import { resolvePortalY } from "@/legacy/babidiPortals/gameRules/portalGeometry";
import {
  clampPortalX,
  freeGhostY,
} from "@/legacy/babidiPortals/gameRules/portalPlacementRules";
import { BabidiPortalConstants } from "@/legacy/babidiPortals/constants";
import type {
  BabidiPortalGhost,
  BabidiPortalKind,
} from "@/legacy/babidiPortals/types";
import type { PortalDirection } from "@/legacy/babidiPortals/portals";
import type { BattleObstacle } from "@/utils/types/maps/battle";

type GhostPlayer = Pick<Player, "x" | "y" | "groundY">;

/** Cria o fantasma do portal no centro do player assim que o tipo é fixado. */
export function createPortalGhost(
  kind: BabidiPortalKind,
  player: GhostPlayer,
  obstacles: BattleObstacle[],
): BabidiPortalGhost {
  const x = clampPortalX(player.x);
  const y = resolvePortalY(kind, x, player.y, player.groundY, obstacles);
  return { kind, x, y };
}

/** Move o fantasma conforme as direções pressionadas no controle. */
export function stepPortalGhost(
  current: BabidiPortalGhost,
  dir: Record<PortalDirection, boolean>,
  player: GhostPlayer,
  obstacles: BattleObstacle[],
): BabidiPortalGhost | null {
  const dx = (dir.right ? 1 : 0) - (dir.left ? 1 : 0);
  const dy = (dir.down ? 1 : 0) - (dir.up ? 1 : 0);
  if (dx === 0 && dy === 0) return null;

  const x = clampPortalX(current.x + dx * BabidiPortalConstants.MOVE_PX);
  const freeY = freeGhostY(current.kind, current.y, dy);
  const y = resolvePortalY(
    current.kind,
    x,
    freeY,
    player.groundY,
    obstacles,
  );
  return { kind: current.kind, x, y };
}
