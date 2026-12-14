export type TouchControlId = "movement" | "actions";

export type ControlPosition = {
  /** Percentual da largura da viewport (0-100), ponto âncora do controle. */
  x: number;
  /** Percentual da altura da viewport (0-100), ponto âncora do controle. */
  y: number;
};

export type TouchControlsLayout = Record<TouchControlId, ControlPosition>;

export const DEFAULT_TOUCH_CONTROLS_LAYOUT: TouchControlsLayout = {
  movement: { x: 6, y: 50 },
  actions: { x: 93.5, y: 50 },
};

export function clampControlPosition(pos: ControlPosition): ControlPosition {
  return {
    x: Math.min(96, Math.max(4, pos.x)),
    y: Math.min(96, Math.max(4, pos.y)),
  };
}

export function parseTouchControlsLayout(raw: string | null): TouchControlsLayout {
  if (!raw) return DEFAULT_TOUCH_CONTROLS_LAYOUT;
  try {
    const parsed = JSON.parse(raw) as Partial<Record<TouchControlId, Partial<ControlPosition>>>;
    const movement = parsed.movement;
    const actions = parsed.actions;
    return {
      movement: clampControlPosition({
        x: typeof movement?.x === "number" ? movement.x : DEFAULT_TOUCH_CONTROLS_LAYOUT.movement.x,
        y: typeof movement?.y === "number" ? movement.y : DEFAULT_TOUCH_CONTROLS_LAYOUT.movement.y,
      }),
      actions: clampControlPosition({
        x: typeof actions?.x === "number" ? actions.x : DEFAULT_TOUCH_CONTROLS_LAYOUT.actions.x,
        y: typeof actions?.y === "number" ? actions.y : DEFAULT_TOUCH_CONTROLS_LAYOUT.actions.y,
      }),
    };
  } catch {
    return DEFAULT_TOUCH_CONTROLS_LAYOUT;
  }
}
