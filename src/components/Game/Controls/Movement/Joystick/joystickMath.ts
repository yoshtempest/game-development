export type JoystickDir = "up" | "down" | "left" | "right";

/**
 * Fração do curso em que o joystick ainda não responde. É proporcional porque
 * um valor em pixels comia quase todo o curso nas telas pequenas.
 */
export const JOYSTICK_DEADZONE_RATIO = 0.25;

export function getKeyboardOffset(
  pressed: Set<string>,
  maxRadius: number,
): { x: number; y: number } | null {
  let dx = 0;
  let dy = 0;
  if (pressed.has("left")) dx -= 1;
  if (pressed.has("right")) dx += 1;
  if (pressed.has("up")) dy -= 1;
  if (pressed.has("down")) dy += 1;

  if (dx === 0 && dy === 0) return null;

  const len = Math.sqrt(dx * dx + dy * dy);
  const ratio = maxRadius / len;
  return { x: dx * ratio, y: dy * ratio };
}

export function clampToRadius(
  x: number,
  y: number,
  maxRadius: number,
): { x: number; y: number } {
  const distance = Math.sqrt(x * x + y * y);
  if (distance <= maxRadius) return { x, y };
  const ratio = maxRadius / distance;
  return { x: x * ratio, y: y * ratio };
}

/** Metade de um setor de 45°: cada direção, diagonal inclusa, tem o mesmo espaço. */
const HALF_SECTOR_DEG = 22.5;
/** Folga para sair de uma direção já ativa: o dedo tremendo na borda não alterna. */
const HYSTERESIS_DEG = 6;

type DirOptions = {
  /** Distância do centro (px) abaixo da qual nada responde. */
  deadzone: number;
  /** Direções ativas agora, para a folga de saída. */
  active?: ReadonlySet<JoystickDir>;
};

/**
 * Traduz o deslocamento em direções pelo ângulo. Comparar cada eixo com um
 * limite fixo deixava faixas mortas na diagonal com o dedo já no fim do curso.
 */
export function getDirsFromOffset(
  x: number,
  y: number,
  { deadzone, active }: DirOptions,
): Set<JoystickDir> {
  const next = new Set<JoystickDir>();
  if (Math.hypot(x, y) <= deadzone) return next;

  const vertical: JoystickDir = y < 0 ? "up" : "down";
  const horizontal: JoystickDir = x < 0 ? "left" : "right";
  const slack = (dir: JoystickDir) => (active?.has(dir) ? HYSTERESIS_DEG : 0);

  /** 0° = totalmente na horizontal; 90° = totalmente na vertical. */
  const angle = (Math.atan2(Math.abs(y), Math.abs(x)) * 180) / Math.PI;

  if (angle >= HALF_SECTOR_DEG - slack(vertical)) next.add(vertical);
  if (angle <= 90 - HALF_SECTOR_DEG + slack(horizontal)) next.add(horizontal);
  return next;
}
