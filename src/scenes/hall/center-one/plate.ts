import { createPlate } from "@/scenes/shared/factories";
import { platePath } from "@/utils/paths";

export const centerOnePlates = [
  createPlate(
    platePath("common.webp"),
    5,
    5,
    "Livraria mais a frente, Refeitório à esquerda e ??? à direita.",
  ),
  createPlate(
    platePath("common.webp"),
    9,
    10,
    "Essa placa foi feita para pi pi pi, pó pó pó... anda para baixo que tem caminho.",
  ),
];
