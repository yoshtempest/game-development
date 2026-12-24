import { BOCAINA_ROUTE } from "@/scenes/shared/routes";

/** Trilha de volta para a quadra. */
export const BARRAGEM_EXIT = { x: 8, y: 12 } as const;

/** Estrada de terra para Bocaina, no fim da margem. */
export const BARRAGEM_BOCAINA_ROAD = { x: 15, y: 7 } as const;

/** Terra fofa onde saem as iscas. */
export const BARRAGEM_DIG_SPOTS = [
  { x: 3, y: 9 },
  { x: 13, y: 9 },
] as const;

/** Balde em que o jogador escolhe a isca do anzol. */
export const BARRAGEM_BUCKET = { x: 10, y: 8 } as const;

/** Entrada pela trilha, ou pela estrada para quem volta de Bocaina. */
export const barragemInitialPosition = (
  lastPage?: string,
): ExplorePosition =>
  lastPage === BOCAINA_ROUTE
    ? { x: 13, y: 7, direction: "left" }
    : { x: 8, y: 10, direction: "up" };
