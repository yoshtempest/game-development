/** Faixa do topo (HUD, menus) em que o joystick flutuante não nasce. */
const TOP_MARGIN_RATIO = 0.25;

type Point = { x: number; y: number };

/** O ponto está na metade da tela em que o joystick mora? */
export function isInFloatingArea(
  point: Point,
  viewport: { width: number; height: number },
  side: "left" | "right",
): boolean {
  if (point.y < viewport.height * TOP_MARGIN_RATIO) return false;
  const isLeftHalf = point.x < viewport.width / 2;
  return side === "left" ? isLeftHalf : !isLeftHalf;
}

const INTERACTIVE_SELECTOR =
  "button, a, input, select, textarea, label, [role='button']";

/** O toque já é de um botão ou de algo clicável? Então não vira joystick. */
export function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest(INTERACTIVE_SELECTOR)) return true;
  // `cursor` é herdado: cobre também o filho de um card clicável.
  return getComputedStyle(target).cursor === "pointer";
}
