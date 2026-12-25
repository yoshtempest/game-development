import { useMemo, useState } from "react";

import { useQuests } from "@/contexts/Navbar/QuestContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";

import { ChoiceBox } from "@/components/Game/Interactions/ChoiceBox";
import { CapsuleHall } from "@/components/Game/Scenes/NewPlace/CapsuleHall";

import { useCrowFeather } from "@/hooks/scene/newPlace/useCrowFeather";
import { NewPlaceScene } from "../NewPlaceScene";
import type { NewPlace } from "@/data/scene/newPlaces";
import {
  CAPSULES,
  CAPSULE_CHARACTER,
  CAPSULE_QUEST,
  CLOGGED_CAPSULE,
  TOXIC_WORLD_ROUTE,
} from "@/data/scene/toxicWorld";

type Props = {
  place: NewPlace;
};

const ORDINARY = "Uma cápsula de desintoxicação. Alguém ronca lá dentro.";

/** Corredor das cápsulas: a entupida leva o Babidi ao mundo tóxico (#457). */
export function CapsuleHallPlace({ place }: Props) {
  const { player } = usePlayer();
  const { quests } = useQuests();
  const { playSound } = useSoundEffects();
  const { navigateWithFade } = useTransitionCtx();
  const [popup, setPopup] = useState<string | null>(null);
  const feather = useCrowFeather(place.path, setPopup);
  const [isAsking, setIsAsking] = useState(false);

  const quest = quests.find(({ id }) => id === CAPSULE_QUEST);
  const isClogged = !quest?.completed;
  const isBabidi = player.character === CAPSULE_CHARACTER;
  const hasQuest = quest !== undefined;

  const interactions = useMemo(() => {
    const openClogged = () => {
      if (!isClogged) setPopup("Borbulhando que é uma beleza. Desentupida.");
      else if (!isBabidi)
        setPopup("O cheiro te derruba para trás. Só alguém tóxico entra aí.");
      else if (!hasQuest)
        setPopup("Entupida. Algum Rick deve estar procurando quem conserte.");
      else setIsAsking(true);
    };
    return Object.fromEntries(
      CAPSULES.map(({ x, y }) => [
        `${x},${y}`,
        x === CLOGGED_CAPSULE.x && y === CLOGGED_CAPSULE.y
          ? openClogged
          : () => setPopup(ORDINARY),
      ]),
    );
  }, [isClogged, isBabidi, hasQuest]);

  return (
    <NewPlaceScene
      place={place}
      solids={CAPSULES}
      interactions={{ ...interactions, ...feather.interactions }}
      interactionLabels={feather.interactionLabels}
      popup={popup}
      setPopup={setPopup}
      renderWorld={(tileSize) => (
        <>
          <CapsuleHall isClogged={isClogged} tileSize={tileSize} />
          {feather.render?.(tileSize)}
        </>
      )}
    >
      {isAsking && (
        <ChoiceBox
          prompt="Morna, borbulhante... entrar na cápsula para relaxar?"
          options={["Entrar", "Melhor não"]}
          onSelect={(index) => {
            setIsAsking(false);
            if (index !== 0) return;
            playSound("openPortal");
            navigateWithFade(TOXIC_WORLD_ROUTE);
          }}
        />
      )}
    </NewPlaceScene>
  );
}
