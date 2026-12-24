import { useKeyHints } from "@/utils/keyBindings";
import { useEffect, useRef, useState } from "react";

import { CONTROLS_HINT_KEY } from "@/data/storageKeys";
import { CONTROLS_HINTS } from "@/data/dialogues/controlsHints";
import { isTouchDevice } from "@/utils/inputDevice";

/** Passos andados até o jogo considerar que o jogador aprendeu a andar. */
const STEPS_TO_LEARN = 4;
/** Tempo que a dica de interação fica na tela depois da de andar. */
const INTERACT_HINT_MS = 7000;

type Stage = "move" | "interact" | "done";

type Params = {
  gridX: number;
  gridY: number;
};

/**
 * Ensina a andar e depois a interagir na primeira exploração (issues #57 e
 * #542): o tutorial de combate só cobre a batalha. É do aparelho, não do slot:
 * quem já sabe jogar não precisa ver de novo num save novo.
 */
export function useControlsHint({ gridX, gridY }: Params): string | null {
  const { loose } = useKeyHints();
  const [stage, setStage] = useState<Stage>(() =>
    localStorage.getItem(CONTROLS_HINT_KEY) === "done" ? "done" : "move",
  );
  const stepsRef = useRef(0);
  const lastTileRef = useRef({ x: gridX, y: gridY });

  useEffect(() => {
    const last = lastTileRef.current;
    if (last.x === gridX && last.y === gridY) return;
    lastTileRef.current = { x: gridX, y: gridY };
    if (stage !== "move") return;
    stepsRef.current += 1;
    if (stepsRef.current >= STEPS_TO_LEARN) setStage("interact");
  }, [gridX, gridY, stage]);

  useEffect(() => {
    if (stage !== "interact") return;
    // Gravado já aqui: quem troca de cena durante a dica não a vê do começo.
    localStorage.setItem(CONTROLS_HINT_KEY, "done");
    const id = setTimeout(() => setStage("done"), INTERACT_HINT_MS);
    return () => clearTimeout(id);
  }, [stage]);

  if (stage === "done") return null;
  return isTouchDevice()
    ? CONTROLS_HINTS[stage].touch
    : loose(CONTROLS_HINTS[stage].keyboard);
}
