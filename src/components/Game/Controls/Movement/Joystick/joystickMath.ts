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

export function getDirsFromOffset(
  x: number,
  y: number,
  deadzone: number,
): Set<JoystickDir> {
  const next = new Set<JoystickDir>();
  if (y < -deadzone) next.add("up");
  else if (y > deadzone) next.add("down");
  if (x < -deadzone) next.add("left");
  else if (x > deadzone) next.add("right");
  return next;
}
