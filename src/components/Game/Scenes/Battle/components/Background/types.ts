export type Props = {
  effectiveBackground?: string;
  zoom: number;
  adjustedBgX: number;
  adjustedBgY: number;
  shake: { x: number; y: number };
  tvFlash: boolean;
  /** Fundo em tons de cinza (domínio do srGuaxinim). */
  monochrome: boolean;
};
