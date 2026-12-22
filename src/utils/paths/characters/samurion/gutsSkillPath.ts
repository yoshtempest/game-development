import { playerPath } from "@/utils/paths/player/playerPath";

/** Artes das habilidades do modo Guts que não são pose de batalha. */
const GUTS_SKILL_FILES = {
  airSlash: "airSlash/AirSlash",
  dash: "dash/dash",
  thrust: "thrust/thrust",
  domain: "domainExpansion/background",
} as const;

export function gutsSkillPath(file: keyof typeof GUTS_SKILL_FILES): string {
  return playerPath(
    `/samurion/inFight/Guts/habilities/${GUTS_SKILL_FILES[file]}.webp`,
  );
}
