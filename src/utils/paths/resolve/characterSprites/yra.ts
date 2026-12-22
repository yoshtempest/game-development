import { playerPath } from "@/utils/paths/player/playerPath";
import { yraStampPath, type YraStamp } from "@/utils/paths/characters/yra/yraSkillPath";

const SEAL_STAMPS: Record<PlayerYraSealState, YraStamp> = {
  yraPreparing: "preparing",
  yraCanalizating: "canalizating",
  yraConjuration: "conjuration",
  yraSpill: "spill",
  yraFocus: "focus",
  yraMix: "mix",
};

/** Poses dos selos da Yra, em `habilities/stamps/`. */
export function resolveYraSprite(
  character: string,
  state: PlayerState,
): string | null {
  if (character !== "yra") return null;
  const stamp = (SEAL_STAMPS as Partial<Record<PlayerState, YraStamp>>)[state];
  return stamp ? yraStampPath(stamp) : null;
}

const ATTACK_STATES: ReadonlySet<PlayerState> = new Set<PlayerState>([
  "attack",
  "crit",
  "punch",
  "kick",
  "blockAttack",
  "fallingAttack",
  "ability",
]);

const MOVING_STATES: ReadonlySet<PlayerState> = new Set<PlayerState>([
  "walk",
  "preWalk",
  "run",
  "preRun",
  "dash",
  "preJump",
  "jump",
]);

/**
 * Substituto para o sprite de batalha que a Yra ainda não tem (ver
 * `IMAGENS_FALTANDO.md`). Só entra quando o arquivo do estado falha, então a
 * arte definitiva aparece sozinha assim que for colocada na pasta.
 */
export function getYraStandInSprite(state: PlayerState): string {
  if (ATTACK_STATES.has(state)) return yraStampPath("conjuration");
  if (MOVING_STATES.has(state)) {
    return playerPath("/yra/movement/movingRight.webp");
  }
  if (state === "blocked" || state === "preAttack") {
    return yraStampPath("preparing");
  }
  return playerPath("/yra/movement/right.webp");
}
