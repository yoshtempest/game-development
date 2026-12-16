export type Dir = "up" | "down" | "left" | "right";

export const DIR_KEYS: Record<string, Dir> = {
  ArrowUp: "up",
  w: "up",
  W: "up",
  ArrowDown: "down",
  s: "down",
  S: "down",
  ArrowLeft: "left",
  a: "left",
  A: "left",
  ArrowRight: "right",
  d: "right",
  D: "right",
};

/** Limpa o estado de "tecla segurada" usado para evitar repeat no explore. */
export function resetHeld(held: Record<Dir, { current: boolean }>) {
  held.up.current = false;
  held.down.current = false;
  held.left.current = false;
  held.right.current = false;
}
