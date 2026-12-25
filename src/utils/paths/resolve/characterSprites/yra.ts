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

/** O ataque básico (windup e golpe) usa a pose do selo Misturar. */
const BASIC_ATTACK_STATES: ReadonlySet<PlayerState> = new Set<PlayerState>([
  "preAttack",
  "attack",
  "crit",
  "blockAttack",
  "fallingAttack",
]);

/** Poses dos selos e do ataque básico da Yra, em `habilities/stamps/`. */
export function resolveYraSprite(
  character: string,
  state: PlayerState,
): string | null {
  if (character !== "yra") return null;
  if (BASIC_ATTACK_STATES.has(state)) return yraStampPath("mix");
  const stamp = (SEAL_STAMPS as Partial<Record<PlayerState, YraStamp>>)[state];
  return stamp ? yraStampPath(stamp) : null;
}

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
 * `IMAGENS_FALTANDO/personagens/yra.md`). Só entra quando o arquivo do estado falha, então a
 * arte definitiva aparece sozinha assim que for colocada na pasta.
 */
export function getYraStandInSprite(state: PlayerState): string {
  if (MOVING_STATES.has(state)) {
    return playerPath("/yra/movement/movingRight.webp");
  }
  if (state === "blocked") return yraStampPath("preparing");
  return playerPath("/yra/movement/right.webp");
}
