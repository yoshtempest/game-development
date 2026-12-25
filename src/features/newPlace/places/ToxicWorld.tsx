import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router";

import { useFlags } from "@/contexts/FlagContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";

import { ChoiceBox } from "@/components/Game/Interactions/ChoiceBox";
import swampStyles from "@/components/Game/Scenes/NewPlace/ToxicSwamp/styles.module.css";

import { NewPlaceScene } from "../NewPlaceScene";
import { createNpc } from "@/scenes/shared/factories";
import {
  mortyToxicoAfter,
  mortyToxicoBefore,
} from "@/data/dialogues/citadel";
import { rickToxicoDialogue } from "@/data/dialogues/toxicWorld";
import type { NewPlace } from "@/data/scene/newPlaces";
import {
  CAPSULE_CHARACTER,
  CAPSULE_HALL_ROUTE,
  CAPSULE_QUEST,
  RICK_TOXICO_BATTLE_ROUTE,
} from "@/data/scene/toxicWorld";
import { npcPath } from "@/utils/paths";
import type { SceneNPCData } from "@/utils/types/maps/exploreScene";

type Props = {
  place: NewPlace;
};

const NAMES = { rickToxico: "Rick Tóxico", mortyToxico: "Morty Tóxico" };

/**
 * Pântano da toxicidade do Babidi, com o Rick Tóxico à espera (issue #457). O
 * Morty Tóxico fica depois da luta e avisa que o Rick está se refazendo: é por
 * ele que se pede a revanche.
 */
export function ToxicWorldPlace({ place }: Props) {
  const { player } = usePlayer();
  const { hasFlag } = useFlags();
  const { quests, updateProgress } = useQuests();
  const { navigateWithFade } = useTransitionCtx();
  const isDefeated = hasFlag("rickToxico");
  const [popup, setPopup] = useState<string | null>(() =>
    isDefeated ? "O pântano ficou quieto. O cano voltou a borbulhar." : null,
  );

  const [isAsking, setIsAsking] = useState(false);

  const quest = quests.find(({ id }) => id === CAPSULE_QUEST);
  const isQuestOpen = quest !== undefined && !quest.completed;

  // A luta devolve o jogador para cá: é aqui que a missão se dá por feita.
  useEffect(() => {
    if (isDefeated && isQuestOpen) updateProgress(CAPSULE_QUEST, 1);
  }, [isDefeated, isQuestOpen, updateProgress]);

  const npcs = useMemo<SceneNPCData[]>(() => {
    const mortyToxico = createNpc(npcPath("/mortyToxico/default.webp"), 12, 8, {
      id: "mortyToxico",
      interaction: (dialogueSystem) => {
        if (isDefeated)
          dialogueSystem.start(mortyToxicoAfter, () => setIsAsking(true));
        else dialogueSystem.start(mortyToxicoBefore);
      },
    });
    if (isDefeated) return [mortyToxico];
    return [
      createNpc(npcPath("/rickToxico/default.webp"), 8, 6, {
        id: "rickToxico",
        interaction: (dialogueSystem) =>
          dialogueSystem.start(rickToxicoDialogue, () =>
            navigateWithFade(RICK_TOXICO_BATTLE_ROUTE),
          ),
      }),
      mortyToxico,
    ];
  }, [isDefeated, navigateWithFade]);

  // Só o Babidi cabe na cápsula; trocar de personagem aqui dentro o devolve.
  if (player.character !== CAPSULE_CHARACTER) {
    return <Navigate to={CAPSULE_HALL_ROUTE} replace />;
  }

  return (
    <NewPlaceScene
      place={place}
      npcs={npcs}
      npcNames={NAMES}
      className={swampStyles.swamp}
      popup={popup}
      setPopup={setPopup}
    >
      {isAsking && (
        <ChoiceBox
          prompt="Esperar o Rick Tóxico se refazer e lutar de novo?"
          options={["Lutar", "Deixar quieto"]}
          onSelect={(index) => {
            setIsAsking(false);
            if (index === 0) navigateWithFade(RICK_TOXICO_BATTLE_ROUTE);
          }}
        />
      )}
    </NewPlaceScene>
  );
}
