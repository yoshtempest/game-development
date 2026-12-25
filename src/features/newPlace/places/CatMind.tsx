import { useCallback, useMemo, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";

import { useQuests } from "@/contexts/Navbar/QuestContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";

import { MindFlash } from "@/components/Game/Scenes/NewPlace/MindFlash";

import { NewPlaceScene } from "../NewPlaceScene";
import { createNpc } from "@/scenes/shared/factories";
import { getInvestedPoints } from "@/gameRules/player/statPoints";
import { catMindChat } from "@/data/dialogues/citadel";
import type { CatMindMode } from "@/data/scene/catMind";
import { CAT_MIND_QUEST } from "@/data/scene/citadel";
import type { NewPlace } from "@/data/scene/newPlaces";
import { RICK_WORLD_ROUTE } from "@/data/scene/toxicWorld";
import { npcPath } from "@/utils/paths";

type Props = {
  place: NewPlace;
};

const NAMES = { gatoFalante: "Gato Falante" };

/** Mente do Gato Falante: a viagem devolve os pontos de status gastos. */
export function CatMindPlace({ place }: Props) {
  const location = useLocation();
  const navigate = useNavigate();
  const { player } = usePlayer();
  const { progress, refundStats } = useCharacterProgress();
  const { updateProgress } = useQuests();
  // Só a conversa com o gato manda o modo: pela URL ninguém perde os pontos
  // onde estão nem encara a tela piscando sem ter escolhido.
  const [mode] = useState(
    () => (location.state as { catMind?: CatMindMode } | null)?.catMind,
  );
  const [isInside, setIsInside] = useState(mode !== undefined);
  const [popup, setPopup] = useState<string | null>(null);

  const { character } = player;

  const finish = useCallback(() => {
    const points = getInvestedPoints(progress[character]);
    refundStats(character);
    updateProgress(CAT_MIND_QUEST, 1);
    setIsInside(false);
    setPopup(
      points > 0
        ? `Sua mente clareou. ${points} pontos voltaram: distribua de novo no menu Status.`
        : "Sua mente clareou. Não havia ponto gasto para devolver.",
    );
    // Recarregar a página aqui não repete a viagem.
    void navigate(place.path, { replace: true, state: null });
  }, [progress, character, refundStats, updateProgress, navigate, place.path]);

  const npcs = useMemo(
    () => [
      createNpc(npcPath("/talkingCat/default.webp"), 8, 7, {
        id: "gatoFalante",
        interaction: (dialogueSystem) => dialogueSystem.start(catMindChat),
      }),
    ],
    [],
  );

  if (!mode) return <Navigate to={RICK_WORLD_ROUTE} replace />;

  return (
    <>
      <NewPlaceScene
        place={place}
        npcs={npcs}
        npcNames={NAMES}
        popup={popup}
        setPopup={setPopup}
      />
      {isInside && <MindFlash mode={mode} onDone={finish} />}
    </>
  );
}
