import { useEffect, useMemo, useState } from "react";

import { useFlags } from "@/contexts/FlagContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";

import { ChoiceBox } from "@/components/Game/Interactions/ChoiceBox";

import { NewPlaceScene } from "../NewPlaceScene";
import { createNpc } from "@/scenes/shared/factories";
import { defineDialogue } from "@/data/dialogues/defineDialogue";
import {
  WORLD_TALKS,
  doofusThanks,
  getDoofusMission,
  getDoofusWaiting,
} from "@/data/dialogues/worlds";
import { getNpcDisplayName } from "@/data/npc/displayNames";
import { QUESTS } from "@/data/quests";
import type { NewPlace } from "@/data/scene/newPlaces";
import {
  WORLD_CHIEFS,
  WORLD_CHIEF_SPOT,
  WORLD_DOOFUS_SPOT,
  getWorldBattleRoute,
  getWorldFlag,
  type ChiefWorldId,
} from "@/data/scene/worldChiefs";
import { WORLD_RESIDENT_NPCS } from "@/data/scene/worldNpcs";
import { npcPath } from "@/utils/paths";

type Props = {
  place: NewPlace;
  worldId: ChiefWorldId;
};

/**
 * Mundo atrás de um portal: o Doofus Rick passa a missão, e quem o conselho
 * dos vilões pôs no comando conversa antes de lutar. Vencido, aceita revanche.
 */
export function WorldPlace({ place, worldId }: Props) {
  const { hasFlag } = useFlags();
  const { quests, addQuest, updateProgress } = useQuests();
  const { navigateWithFade } = useTransitionCtx();
  const [isAsking, setIsAsking] = useState(false);

  const chief = WORLD_CHIEFS[worldId];
  const chiefName = getNpcDisplayName(chief.npcType);
  const questId = getWorldFlag(worldId);
  const isBeaten = hasFlag(questId);
  const quest = quests.find(({ id }) => id === questId);
  const status = quest?.completed ? "done" : quest ? "active" : "new";

  // A luta devolve o jogador para cá: é aqui que a missão se dá por feita.
  useEffect(() => {
    if (isBeaten && status === "active") updateProgress(questId, 1);
  }, [isBeaten, status, questId, updateProgress]);

  const { npcs, npcNames } = useMemo(() => {
    const { rumor, challenge, beaten } = WORLD_TALKS[worldId];
    const residents = WORLD_RESIDENT_NPCS[worldId] ?? [];
    const fight = () =>
      navigateWithFade(getWorldBattleRoute(worldId), {
        state: { npcLevel: chief.level },
      });
    return {
      npcs: [
        createNpc(
          npcPath("/doofusRick/default.webp"),
          WORLD_DOOFUS_SPOT.x,
          WORLD_DOOFUS_SPOT.y,
          {
            id: "doofusRick",
            interaction: (dialogueSystem) => {
              if (status === "done") dialogueSystem.start(doofusThanks);
              else if (status === "active")
                dialogueSystem.start(getDoofusWaiting(chiefName));
              else
                dialogueSystem.start(getDoofusMission(rumor, chiefName), () =>
                  addQuest(QUESTS[questId]),
                );
            },
          },
        ),
        createNpc(
          npcPath(`/${chief.npcType}/${chief.pose ?? "default"}.webp`),
          WORLD_CHIEF_SPOT.x,
          WORLD_CHIEF_SPOT.y,
          {
            id: chief.npcType,
            interaction: (dialogueSystem) => {
              if (isBeaten)
                dialogueSystem.start(defineDialogue([beaten]), () =>
                  setIsAsking(true),
                );
              else dialogueSystem.start(defineDialogue([...challenge]), fight);
            },
          },
        ),
        ...residents.map((resident) =>
          createNpc(resident.sprite, resident.gridX, resident.gridY, {
            id: resident.id,
            interaction: (dialogueSystem) => {
              dialogueSystem.start([
                {
                  src: resident.sprite,
                  name: resident.name,
                  message: resident.dialogue,
                },
              ]);
            },
          }),
        ),
      ],
      npcNames: {
        doofusRick: "Doofus Rick",
        [chief.npcType]: chiefName,
        ...Object.fromEntries(residents.map((r) => [r.id, r.name])),
      },
    };
  }, [
    worldId,
    chief,
    chiefName,
    questId,
    status,
    isBeaten,
    addQuest,
    navigateWithFade,
  ]);

  return (
    <NewPlaceScene place={place} npcs={npcs} npcNames={npcNames}>
      {isAsking && (
        <ChoiceBox
          prompt={`Lutar de novo? (${chiefName})`}
          options={["Lutar", "Agora não"]}
          onSelect={(index) => {
            setIsAsking(false);
            if (index !== 0) return;
            navigateWithFade(getWorldBattleRoute(worldId), {
              state: { npcLevel: chief.level },
            });
          }}
        />
      )}
    </NewPlaceScene>
  );
}
