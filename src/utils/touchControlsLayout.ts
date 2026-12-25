export type TouchControlId =
  | "movement"
  | "confirm"
  | "cancel"
  | "open"
  | "dash";

export type ControlPosition = {
  /** Percentual da largura da viewport (0-100), ponto âncora do controle. */
  x: number;
  /** Percentual da altura da viewport (0-100), ponto âncora do controle. */
  y: number;
};

export type TouchControlsLayout = Record<TouchControlId, ControlPosition>;

export const DEFAULT_TOUCH_CONTROLS_LAYOUT: TouchControlsLayout = {
  movement: { x: 6, y: 50 },
  // Em arco, como o polegar gira: B mais baixo e para dentro, L mais alto.
  confirm: { x: 94, y: 44 },
  cancel: { x: 85, y: 60 },
  open: { x: 94, y: 28 },
  dash: { x: 76, y: 74 },
};

/** Onde ficava o grupo único B/L/menu, antes de cada um ter a sua posição. */
const LEGACY_ACTIONS_POSITION: ControlPosition = { x: 93.5, y: 50 };

export function clampControlPosition(pos: ControlPosition): ControlPosition {
  return {
    x: Math.min(96, Math.max(4, pos.x)),
    y: Math.min(96, Math.max(4, pos.y)),
  };
}

/** Troca os lados: o direcional vai para a direita e os botões para a esquerda. */
export function mirrorTouchControlsLayout(
  layout: TouchControlsLayout,
): TouchControlsLayout {
  const mirror = ({ x, y }: ControlPosition) => ({ x: 100 - x, y });
  return {
    movement: mirror(layout.movement),
    confirm: mirror(layout.confirm),
    cancel: mirror(layout.cancel),
    open: mirror(layout.open),
    dash: mirror(layout.dash),
  };
}

type SavedPositions = Partial<Record<string, Partial<ControlPosition>>>;

function readPosition(
  saved: Partial<ControlPosition> | undefined,
  fallback: ControlPosition,
): ControlPosition {
  return clampControlPosition({
    x: typeof saved?.x === "number" ? saved.x : fallback.x,
    y: typeof saved?.y === "number" ? saved.y : fallback.y,
  });
}

export function parseTouchControlsLayout(raw: string | null): TouchControlsLayout {
  if (!raw) return DEFAULT_TOUCH_CONTROLS_LAYOUT;
  try {
    const parsed = JSON.parse(raw) as SavedPositions;
    const legacy = readPosition(parsed.actions, LEGACY_ACTIONS_POSITION);
    // Quem já tinha movido o grupo encontra os três botões no mesmo lugar.
    const read = (id: Exclude<TouchControlId, "movement">) => {
      const base = DEFAULT_TOUCH_CONTROLS_LAYOUT[id];
      return readPosition(parsed[id], {
        x: base.x + legacy.x - LEGACY_ACTIONS_POSITION.x,
        y: base.y + legacy.y - LEGACY_ACTIONS_POSITION.y,
      });
    };
    return {
      movement: readPosition(
        parsed.movement,
        DEFAULT_TOUCH_CONTROLS_LAYOUT.movement,
      ),
      confirm: read("confirm"),
      cancel: read("cancel"),
      open: read("open"),
      dash: read("dash"),
    };
  } catch {
    return DEFAULT_TOUCH_CONTROLS_LAYOUT;
  }
}
