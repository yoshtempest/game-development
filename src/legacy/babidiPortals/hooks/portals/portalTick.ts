import { buildTravelLockSpec } from "@/legacy/babidiPortals/gameRules/portalWarpRules";
import type { BabidiPortal } from "@/legacy/babidiPortals/types";

/**
 * Corpo do tick dos portais, extraído do hook para manter o `useBabidiPortals`
 * enxuto. Tudo entra por parâmetro — nenhum estado do React é criado aqui —,
 * então a ordem dos efeitos no hook permanece a mesma.
 */

type FlyingLike = { x: number; y: number };
type TravelLike = Parameters<typeof buildTravelLockSpec>[0][number];

type TickDeps = {
  now: number;
  portalsRef: { current: BabidiPortal[] };
  commitPortals: (next: BabidiPortal[]) => void;
  advance: (portal: BabidiPortal, now: number) => BabidiPortal;
  findFlying: (list: BabidiPortal[]) => FlyingLike | null;
  setFocus: (focus: FlyingLike | null) => void;
  focusingRef: { current: boolean };
  flow: string;
  moveGhost: () => void;
  runTeleports: (now: number) => void;
  updatePlayerTravel: (now: number) => void;
  updateTravel: () => void;
  updateLanding: (now: number) => void;
  playerTraveling: boolean;
  travelRef: { current: TravelLike[] };
  summons: { id: string }[];
  allies: { id: string }[];
  engageLocks: (now: number) => void;
  engageTravelLocks: (now: number, spec: ReturnType<typeof buildTravelLockSpec>) => void;
  releaseLocks: () => void;
};

/** Atualiza voo, foco de câmera, travessia e travas de tempo/ação. */
export function runPortalTick(deps: TickDeps): void {
  const {
    now,
    portalsRef,
    commitPortals,
    advance,
    findFlying,
    setFocus,
    focusingRef,
    flow,
    moveGhost,
    runTeleports,
    updatePlayerTravel,
    updateTravel,
    updateLanding,
    playerTraveling,
    travelRef,
    summons,
    allies,
    engageLocks,
    engageTravelLocks,
    releaseLocks,
  } = deps;

  const flyingBefore = findFlying(portalsRef.current);
  if (flyingBefore) {
    commitPortals(portalsRef.current.map((portal) => advance(portal, now)));
  }

  const flying = findFlying(portalsRef.current);
  if (flying) {
    setFocus({ x: flying.x, y: flying.y });
  } else if (focusingRef.current) {
    setFocus(null);
  }
  focusingRef.current = flying !== null;

  if (flow === "positioning") moveGhost();
  if (flow === "idle" && !flying) runTeleports(now);
  updatePlayerTravel(now);
  updateTravel();

  // Fluxo/voo: o mundo para inteiro (o player está montando o par).
  // Travessia: só quem está caindo congela — o resto do mundo segue.
  const traveling = playerTraveling || travelRef.current.length > 0;
  if (flow !== "idle" || flying) {
    engageLocks(now);
  } else if (traveling) {
    engageTravelLocks(
      now,
      buildTravelLockSpec(
        travelRef.current,
        playerTraveling,
        summons,
        allies,
      ),
    );
  } else {
    releaseLocks();
  }

  updateLanding(now);
}

/** Índice do último portal fincado, usado pelo `undoLast`. */
export function lastPlacedPortalIndex(list: BabidiPortal[]): number {
  for (let i = list.length - 1; i >= 0; i--) {
    if (list[i]?.phase === "placed") return i;
  }
  return -1;
}
