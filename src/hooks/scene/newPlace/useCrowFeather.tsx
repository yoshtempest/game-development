import { useMemo } from "react";

import { useQuests } from "@/contexts/Navbar/QuestContext";

import { CrowFeather } from "@/components/Game/Scenes/NewPlace/CrowFeather";
import { CROWS_QUEST, CROW_FEATHERS } from "@/data/scene/citadel";

const TOTAL = CROW_FEATHERS.length;

/**
 * Pena dos corvos neste lugar, quando é a vez dela. O tile não fica sólido:
 * mudar o mapa ao pegá-la devolveria o jogador à entrada.
 */
export function useCrowFeather(
  path: string,
  setPopup: (message: string | null) => void,
) {
  const { quests, updateProgress } = useQuests();
  const quest = quests.find(({ id }) => id === CROWS_QUEST);
  const found = quest?.progress ?? 0;
  const spot = quest ? CROW_FEATHERS[found] : undefined;
  const feather = spot?.path === path ? spot : undefined;

  return useMemo(() => {
    if (!feather) return { interactions: {}, interactionLabels: {}, render: null };
    const key = `${feather.x},${feather.y}`;
    const next = CROW_FEATHERS[found + 1];
    return {
      interactions: {
        [key]: () => {
          updateProgress(CROWS_QUEST, 1);
          setPopup(
            `Pena ${found + 1} de ${TOTAL}. ${next?.hint ?? "Os corvos esperam na Janela do Tempo."}`,
          );
        },
      },
      interactionLabels: { [key]: "[L] Pegar pena" },
      render: (tileSize: number) => (
        <CrowFeather x={feather.x} y={feather.y} tileSize={tileSize} />
      ),
    };
  }, [feather, found, setPopup, updateProgress]);
}
