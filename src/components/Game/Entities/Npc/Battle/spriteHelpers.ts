import { getSpritePath } from "@/utils/npc/getSpritePath";
import {
  isPetFollowSpritePath,
  petBattleFollowSpritePath,
} from "@/utils/character/petVisuals";

export function resolveNpcBattleSprite(params: {
  npcType: string;
  state: string;
  npcPhase: number;
  isAlfa: boolean;
  isPet: boolean;
  followUnavailableFor: string | null;
  showPushed: boolean;
  direction: Player["direction"];
}): { followPath: string | null; basePath: string } {
  const {
    npcType,
    state,
    npcPhase,
    isAlfa,
    isPet,
    followUnavailableFor,
    showPushed,
    direction,
  } = params;

  // Pet: a prioridade é a arte de `follow/` (a mesma que acompanha o jogador
  // na exploração); se o pet não tiver essa pasta, cai na arte de batalha.
  const followPath =
    isPet && followUnavailableFor !== npcType
      ? petBattleFollowSpritePath(npcType, direction, state)
      : null;
  const basePath =
    followPath ??
    getSpritePath(npcType, showPushed ? "pushed" : state, npcPhase, isAlfa);
  return { followPath, basePath };
}

export function resolveNpcBattleSrc(params: {
  isExploding: boolean;
  /** Arte de vitória/derrota; `null` mantém o sprite do estado atual. */
  outroSrc: string | null;
  isHungryDeathRunning: boolean;
  runFrame: number;
  basePath: string;
  npcPathProjectile: (path: string) => string;
  npcPath: (path: string) => string;
}): string {
  const {
    isExploding,
    outroSrc,
    isHungryDeathRunning,
    runFrame,
    basePath,
    npcPathProjectile,
    npcPath,
  } = params;
  if (isExploding) return npcPathProjectile("/explosion.webp");
  if (outroSrc) return outroSrc;
  if (isHungryDeathRunning) return npcPath(`/hungryDeath/run${runFrame + 1}.webp`);
  return `${basePath}`;
}

/** Fallback genérico de sprite de NPC: walk → default → walk. */
export function resolveNpcFallbackSprite(prev: string): string {
  if (prev.endsWith("/walk.webp")) return prev;
  if (prev.endsWith("/default.webp")) {
    return prev.replace(/default\.webp$/, "walk.webp");
  }
  return prev.replace(/[^/]+$/, "default.webp");
}

export function isPetArtSprite(resolvedSrc: string, isPet: boolean): boolean {
  return (
    isPetFollowSpritePath(resolvedSrc) ||
    (isPet && resolvedSrc.endsWith("/default.webp"))
  );
}

export function computeFlipX(
  isPetArt: boolean,
  direction: Player["direction"],
): number {
  if (isPetArt) return direction === "left" ? -1 : 1;
  return direction === "right" ? -1 : 1;
}
