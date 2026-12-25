import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router";

import { useFlags } from "@/contexts/FlagContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";

import { ChoiceBox } from "@/components/Game/Interactions/ChoiceBox";
import { ToxicLake } from "@/components/Game/Scenes/NewPlace/ToxicLake";
import swampStyles from "@/components/Game/Scenes/NewPlace/ToxicSwamp/styles.module.css";

import { NewPlaceScene } from "../NewPlaceScene";
import { PURIFICATION_BONUS } from "@/gameRules/player/statPoints";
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
  TOXIC_LAKE,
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
  const { progress, purify } = useCharacterProgress();
  const { navigateWithFade } = useTransitionCtx();
  const isDefeated = hasFlag("rickToxico");
  const [popup, setPopup] = useState<string | null>(() =>
    isDefeated ? "O pântano ficou quieto. O cano voltou a borbulhar." : null,
  );

  const [isAsking, setIsAsking] = useState(false);
  const [isAtLake, setIsAtLake] = useState(false);
  const isPurified = Boolean(progress[player.character].statBonus);

  const { interactions, interactionLabels } = useMemo(() => {
    const touchLake = () => {
      if (!isDefeated) setPopup("O lago ferve de veneno. Enquanto o Rick Tóxico mandar aqui, não dá para entrar.");
      else if (isPurified) setPopup("A água limpa reflete você. O lago já te deu tudo o que tinha.");
      else setIsAtLake(true);
    };
    const keys = TOXIC_LAKE.map(({ x, y }) => `${x},${y}`);
    return {
      interactions: Object.fromEntries(keys.map((key) => [key, touchLake])),
      interactionLabels: Object.fromEntries(
        keys.map((key) => [key, "[L] Tocar no lago"]),
      ),
    };
  }, [isDefeated, isPurified]);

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
      solids={TOXIC_LAKE}
      interactions={interactions}
      interactionLabels={interactionLabels}
      renderWorld={(tileSize) => (
        <ToxicLake tileSize={tileSize} isClean={isDefeated} />
      )}
      className={swampStyles.swamp}
      popup={popup}
      setPopup={setPopup}
    >
      {isAtLake && (
        <ChoiceBox
          prompt="Sem o Rick Tóxico, a água do lago ficou limpa. Entrar e se purificar?"
          options={["Purificar-se", "Agora não"]}
          onSelect={(index) => {
            setIsAtLake(false);
            if (index !== 0) return;
            purify(player.character);
            setPopup(`A toxicidade foi embora. +${PURIFICATION_BONUS} em todos os status!`);
          }}
        />
      )}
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
