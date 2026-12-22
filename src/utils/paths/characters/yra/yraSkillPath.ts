import { playerPath } from "@/utils/paths/player/playerPath";

const BASE = "/yra/inFight/habilities";

/** Artes das magias da Yra que existem em disco. */
const YRA_SKILL_FILES = {
  blade: "blades/blade",
  diagonalBlade: "blades/diagonalBlade",
  cage: "cage/cage",
  hydroPump: "hydroPump/preparing",
  // O nome da pasta é esse mesmo no disco.
  portal: "portal/portal",
  vortex: "vortice/vortice",
} as const;

export function yraSkillPath(file: keyof typeof YRA_SKILL_FILES): string {
  return playerPath(`${BASE}/${YRA_SKILL_FILES[file]}.webp`);
}

/** Clone de sombra: usa as artes da própria Yra. */
export function yraClonePath(pose: "idle" | "walk" | "throw"): string {
  if (pose === "throw") return yraStampPath("mix");
  return playerPath(
    `/yra/movement/${pose === "walk" ? "movingRight" : "right"}.webp`,
  );
}

export type YraStamp =
  | "preparing"
  | "canalizating"
  | "conjuration"
  | "spill"
  | "focus"
  | "mix";

/** Poses dos selos. */
export function yraStampPath(stamp: YraStamp): string {
  return playerPath(`${BASE}/stamps/${stamp}.webp`);
}
