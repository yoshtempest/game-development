export type LibraryPassageCutscene = {
  npcs: SceneNPCData[];
  /** Estantes abertas (troca o fundo da cena). */
  open: boolean;
  camera: { x: number; y: number };
  /** Fala em curso; `null` durante os passos automáticos. */
  line: Dialogue | null;
  next: () => void;
};
