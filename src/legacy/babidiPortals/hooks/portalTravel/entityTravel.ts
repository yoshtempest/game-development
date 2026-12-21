import {
  advanceEntityTravel,
  landingGround,
  groundFallTargetY,
} from "@/legacy/babidiPortals/gameRules/portalTravelRules";
import { groundUnder } from "@/legacy/babidiPortals/gameRules/portalGeometry";
import type { BattleObstacle } from "@/utils/types/maps/battle";
import type {
  EntityTravel,
  PortalTravelGroup,
  PortalWarp,
} from "@/legacy/babidiPortals/portals";
import type { Props } from "./types";

type EntityWriters = Pick<Props, "npc" | "setSummons" | "setAllies" | "setPet">;

/** Escreve a posição de uma entidade não-player pelo grupo a que pertence. */
export function writeTravelEntity(
  { npc, setSummons, setAllies, setPet }: EntityWriters,
  group: PortalTravelGroup,
  id: string,
  x: number,
  y: number,
) {
  if (group === "npc") {
    npc.updateNpc({ x, y });
  } else if (group === "summon") {
    setSummons((prev) => prev.map((s) => (s.id === id ? { ...s, x, y } : s)));
  } else if (group === "ally") {
    setAllies((prev) => prev.map((s) => (s.id === id ? { ...s, x, y } : s)));
  } else {
    setPet((prev) => (prev ? { ...prev, x, y } : prev));
  }
}

type StartEntityWarpParams = {
  writers: EntityWriters;
  group: PortalTravelGroup;
  id: string;
  key: string;
  fromX: number;
  fromY: number;
  warp: PortalWarp;
  obstacles: BattleObstacle[];
  playSound: () => void;
  pushTravel: (travel: EntityTravel) => void;
};

/**
 * Inicia a travessia de uma entidade não-player. Portal terrestre na origem =
 * queda simulada (o AI **dessa entidade** fica congelado pelo efeito de
 * travessia e esta queda escreve x/y); os demais cruzam na hora e, se o
 * destino estiver suspenso, caem até o chão.
 */
export function startEntityPortalTravel({
  writers,
  group,
  id,
  key,
  fromX,
  fromY,
  warp,
  obstacles,
  playSound,
  pushTravel,
}: StartEntityWarpParams): void {
  if (warp.source.kind === "ground") {
    pushTravel({
      key,
      group,
      id,
      dest: warp.dest,
      phase: "descend",
      x: fromX,
      y: fromY,
      vy: 0,
      targetY: groundFallTargetY(warp.source),
    });
    return;
  }
  writeTravelEntity(writers, group, id, warp.dest.x, warp.dest.y);
  playSound();
  const ground = landingGround(warp.dest, obstacles);
  if (ground !== null) {
    pushTravel({
      key,
      group,
      id,
      dest: warp.dest,
      phase: "land",
      x: warp.dest.x,
      y: warp.dest.y,
      vy: 0,
      targetY: ground,
    });
  }
}

type AdvanceTravelParams = {
  travels: EntityTravel[];
  obstacles: BattleObstacle[];
  writers: EntityWriters;
  playSound: () => void;
};

/** Avança as quedas em curso; a travessia cruza ao fim do afundamento. */
export function advancePortalTravels({
  travels,
  obstacles,
  writers,
  playSound,
}: AdvanceTravelParams): EntityTravel[] {
  if (travels.length === 0) return travels;
  const remaining: EntityTravel[] = [];
  for (const travel of travels) {
    const step = advanceEntityTravel(travel, obstacles);
    writeTravelEntity(writers, travel.group, travel.id, step.x, step.y);
    if (step.crossed) playSound();
    if (step.next) remaining.push(step.next);
  }
  return remaining;
}

/** Destino do pet: cruza na hora e já sai no chão do portal de destino. */
export function getPetWarpPosition(
  warp: PortalWarp,
  obstacles: BattleObstacle[],
): { x: number; y: number } {
  return {
    x: warp.dest.x,
    y: Math.max(warp.dest.y, groundUnder(warp.dest, obstacles)),
  };
}
