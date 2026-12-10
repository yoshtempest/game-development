/**
 * Esferas do natsuki (habilidades "blue"/"red").
 *
 * A sequência de Setup (`habilities/Setup/one.webp` → `two.webp` → `three.webp`) e
 * a física da esfera são conduzidas por `useNatsukiSpheres`; a cena só desenha
 * o frame atual. A blue é persistente e controlável (atrai inimigos); a red é
 * um arremesso que empurra quem estiver no caminho.
 */
export type NatsukiSphereVariant = "blue" | "red" | "purple";

export type NatsukiSpherePhase =
  /** purple: a blue e a red convergem até a cabeça e se fundem (junction.webp). */
  | "junction"
  /** `one.webp`: surge na cabeça com blink (silhueta branca → forma normal). */
  | "spawning"
  /** `two.webp`: desliza da cabeça para o centro-direita do personagem. */
  | "moving"
  /** blue: conduzida pelo jogador (o personagem não anda). */
  | "controlled"
  /** blue: parada no lugar, ainda atraindo. */
  | "parked"
  /** blue: escala→0 + fade-out antes de sumir. */
  | "dismissing"
  /** red e purple: arremessada em linha reta. */
  | "firing";

export type NatsukiSphere = {
  variant: NatsukiSphereVariant;
  phase: NatsukiSpherePhase;
  x: number;
  y: number;
  /** Multiplicador de tamanho (0.1 no surgimento → 1). */
  scale: number;
  /** 1 = silhueta branca total (blink); 0 = forma normal. */
  blink: number;
  /** Opacidade (fade-out do dismiss). */
  opacity: number;
  direction: Direction;
  /** Blue durante a junção da purple (só a fase `junction` usa). */
  blueX?: number;
  blueY?: number;
  /** Red durante a junção da purple (só a fase `junction` usa). */
  redX?: number;
  redY?: number;
};

/** Foco de câmera enquanto a blue é controlada (a câmera segue a esfera). */
export type NatsukiSphereFocus = { x: number; y: number } | null;
