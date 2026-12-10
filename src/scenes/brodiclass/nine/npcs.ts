import { playerPath } from "@/utils/paths";

import { createNpc } from "@/scenes/shared/factories";

export const cantinaTwoNpcs = [
  createNpc(playerPath("/samurion/movement/right.webp"), 6, 6),
  createNpc(playerPath("/marshadow/movement/up.webp"), 8, 8),
  createNpc(playerPath("/ematron/default.webp"), 14, 4),
  createNpc(playerPath("/srGuaxinim/movement/down.webp"), 7, 4),
  createNpc(playerPath("/laricell/movement/up.webp"), 15, 10),
  createNpc(playerPath("/drika/movement/up.webp"), 14, 10),
  createNpc(playerPath("/yra/default.webp"), 13, 9),
  createNpc(playerPath("/camyKaze/default.webp"), 14, 8),
];
