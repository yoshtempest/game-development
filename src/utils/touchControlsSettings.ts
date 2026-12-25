export type TouchControlsSettings = {
  /** Multiplicador do tamanho do direcional. */
  movementScale: number;
  /** Multiplicador do tamanho dos botões. */
  buttonsScale: number;
  opacity: number;
  /** Botão de dash na batalha, no lugar dos dois toques no direcional. */
  dashButton: boolean;
  /** O joystick nasce onde o polegar encostar, no lado dele da tela. */
  floatingJoystick: boolean;
};

export const DEFAULT_TOUCH_CONTROLS_SETTINGS: TouchControlsSettings = {
  movementScale: 1,
  buttonsScale: 1,
  opacity: 1,
  dashButton: false,
  floatingJoystick: true,
};

export const CONTROL_SCALE_RANGE = { min: 0.8, max: 1.6 };
/** O mínimo ainda deixa ver onde está o controle. */
export const CONTROL_OPACITY_RANGE = { min: 0.3, max: 1 };

function readNumber(
  value: unknown,
  { min, max }: { min: number; max: number },
  fallback: number,
): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function readFlag(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

export function parseTouchControlsSettings(
  raw: string | null,
): TouchControlsSettings {
  const defaults = DEFAULT_TOUCH_CONTROLS_SETTINGS;
  if (!raw) return defaults;
  try {
    const saved = (JSON.parse(raw) ?? {}) as Partial<
      Record<keyof TouchControlsSettings, unknown>
    >;
    return {
      movementScale: readNumber(
        saved.movementScale,
        CONTROL_SCALE_RANGE,
        defaults.movementScale,
      ),
      buttonsScale: readNumber(
        saved.buttonsScale,
        CONTROL_SCALE_RANGE,
        defaults.buttonsScale,
      ),
      opacity: readNumber(
        saved.opacity,
        CONTROL_OPACITY_RANGE,
        defaults.opacity,
      ),
      dashButton: readFlag(saved.dashButton, defaults.dashButton),
      floatingJoystick: readFlag(
        saved.floatingJoystick,
        defaults.floatingJoystick,
      ),
    };
  } catch {
    return defaults;
  }
}
