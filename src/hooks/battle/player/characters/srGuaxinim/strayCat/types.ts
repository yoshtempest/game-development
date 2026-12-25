import type { Props as BombKartProps } from "@/hooks/battle/player/characters/srGuaxinim/bombKart/types";
import type { StrayCatCast } from "@/gameRules/battle/characters/srGuaxinim/strayCat";

export type Props = Omit<BombKartProps, "summons"> & {
  summons: readonly { id: string; x: number; y: number; hp: number }[];
  /** O stand está detonando alguém: ele não pode estar em dois lugares. */
  isKillerQueenBusy: boolean;
};

export type StrayCatApi = {
  cast: StrayCatCast | null;
  press: () => void;
  usable: boolean;
  remaining: number;
};
