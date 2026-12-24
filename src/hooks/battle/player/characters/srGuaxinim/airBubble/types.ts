import type { Props as BombKartProps } from "@/hooks/battle/player/characters/srGuaxinim/bombKart/types";
import type { AirBubbleVisual } from "@/gameRules/battle/characters/srGuaxinim/airBubble";

/** As mesmas dependências do carrinho-bomba: as duas são bomba que anda. */
export type Props = BombKartProps;

export type AirBubbleApi = {
  bubble: AirBubbleVisual | null;
  /** Solta a bolha; com ela no ar, estoura. */
  press: () => void;
  usable: boolean;
  remaining: number;
};
