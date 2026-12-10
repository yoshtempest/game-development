import { playerAbilityPath } from "@/utils/paths/player/playerAbilityBackgroundPath";

import type { BabidiPortalKind } from "@/legacy/babidiPortals/types";

const PORTAL_FILE: Record<BabidiPortalKind, string> = {
  ground: "groundPortal.webp",
  default: "defaultPortal.webp",
  air: "airPortal.webp",
};

/**
 * Sprite do portal do babidi pelo tipo: `ground` (deitado no chão),
 * `default` (em pé) ou `air` (suspenso). Vive em
 * `assets/player/babidi/inFight/habilities/portals/`.
 */
export function babidiPortalPath(kind: BabidiPortalKind): string {
  return playerAbilityPath("babidi", "portals", PORTAL_FILE[kind]);
}
