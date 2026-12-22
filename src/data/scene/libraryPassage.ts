import { npcPath } from "@/utils/paths";
import { createNpc } from "@/scenes/shared/factories";

/** Duração do passo dos dois NPCs entre um tile e outro da cutscene. */
const WALK_MS = 700;

const neimito = (x: number, y: number) =>
  createNpc(npcPath("/neimito/right.webp"), x, y, {
    id: "cutscene-neimito",
    moveMs: WALK_MS,
  });

const ematron = (x: number, y: number, facing: "right" | "up") =>
  createNpc(npcPath(`/ematron/movement/${facing}.webp`), x, y, {
    id: "cutscene-ematron",
    moveMs: WALK_MS,
  });

export type LibraryPassageStep = {
  npcs: SceneNPCData[];
  /** Estantes abertas: a cena usa o fundo da passagem revelada. */
  open: boolean;
  /** Tempo até o próximo passo; `null` = espera o jogador avançar a fala. */
  durationMs: number | null;
};

/**
 * Roteiro da cutscene da biblioteca (#753). A passagem fica no tile (14,2), o
 * mesmo do livro que o jogador usa depois para segui-los.
 */
export const LIBRARY_PASSAGE_STEPS: readonly LibraryPassageStep[] = [
  {
    npcs: [neimito(13, 3), ematron(12, 3, "right")],
    open: false,
    durationMs: null,
  },
  {
    npcs: [neimito(13, 3), ematron(12, 3, "right")],
    open: true,
    durationMs: 1200,
  },
  {
    npcs: [neimito(14, 3), ematron(13, 3, "right")],
    open: true,
    durationMs: WALK_MS,
  },
  {
    npcs: [neimito(14, 2), ematron(14, 3, "up")],
    open: true,
    durationMs: WALK_MS,
  },
  { npcs: [ematron(14, 2, "up")], open: true, durationMs: WALK_MS },
  { npcs: [], open: true, durationMs: 500 },
];

/** Enquadramento da câmera durante a cutscene. */
export const LIBRARY_PASSAGE_CAMERA = { x: 13, y: 3 };
