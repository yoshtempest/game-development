import { BabidiPortalConstants } from "@/legacy/babidiPortals/constants";
import { PORTAL_TIME_ID } from "@/legacy/babidiPortals/hooks/usePortalLocks";
import { bodyHeight } from "@/legacy/babidiPortals/gameRules/portalGeometry";
import type { GameControlLayer } from "@/utils/types/player/controls";
import type {
  BabidiPortal,
  BabidiPortalGhost,
} from "@/legacy/babidiPortals/types";

/**
 * Construções puras do fluxo de colocação. Ficam fora do hook para reduzir a
 * máquina de estados ao despacho de input; nenhum estado do React é tocado
 * aqui.
 */

/** Monta o portal em voo a partir do fantasma confirmado. */
export function createFlyingPortal(
  target: BabidiPortalGhost,
  player: { x: number; y: number },
  playerSize: number,
  counter: number,
  cost: number,
): BabidiPortal {
  const handY = player.y - bodyHeight(playerSize) * 0.55;
  return {
    id: `${PORTAL_TIME_ID}-${counter}`,
    kind: target.kind,
    phase: "flying",
    x: player.x,
    y: handY,
    startX: player.x,
    startY: handY,
    targetX: target.x,
    targetY: target.y,
    startTime: Date.now(),
    cost,
  };
}

/** Custo de um portal dado o teto de mana da batalha. */
export function portalCostFor(playerMaxMana: number): number {
  return Math.ceil(playerMaxMana * BabidiPortalConstants.COST_RATIO);
}

type InputHandlers = {
  confirm: () => void;
  cancel: () => void;
  direction: (direction: "left" | "right" | "up" | "down", pressed: boolean) => void;
};

/** Camada de controle empurrada durante a seleção/posicionamento. */
export function buildPortalControlLayer(
  handlers: InputHandlers,
): GameControlLayer {
  return {
    onConfirm: () => {
      handlers.confirm();
      return true;
    },
    onConfirmRelease: () => {},
    onCancel: () => {
      handlers.cancel();
      return true;
    },
    onCancelRelease: () => {},
    onLeft: () => {
      handlers.direction("left", true);
      return true;
    },
    onRight: () => {
      handlers.direction("right", true);
      return true;
    },
    onUp: () => {
      handlers.direction("up", true);
      return true;
    },
    onDown: () => {
      handlers.direction("down", true);
      return true;
    },
    onLeftRelease: () => {
      handlers.direction("left", false);
    },
    onRightRelease: () => {
      handlers.direction("right", false);
    },
    onUpRelease: () => {
      handlers.direction("up", false);
    },
    onDownRelease: () => {
      handlers.direction("down", false);
    },
    blockGlobalOpen: true,
  };
}
