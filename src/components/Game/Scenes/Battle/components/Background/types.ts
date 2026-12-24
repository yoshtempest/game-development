import type { RefObject } from "react";

export type Props = {
  effectiveBackground?: string;
  zoom: number;
  adjustedBgX: number;
  adjustedBgY: number;
  shakeRef: RefObject<HTMLDivElement | null>;
  tvFlash: boolean;
  /** Fundo em tons de cinza (domínio do srGuaxinim). */
  monochrome: boolean;
};
