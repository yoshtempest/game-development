import { useMemo, useState } from "react";

import { useFlags } from "@/contexts/FlagContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";

import { ChoiceBox } from "@/components/Game/Interactions/ChoiceBox";

import { useCrowFeather } from "@/hooks/scene/newPlace/useCrowFeather";
import { NewPlaceScene } from "../NewPlaceScene";
import { createNpc } from "@/scenes/shared/factories";
import { getRickTalk } from "@/gameRules/quests/citadel";
import {
  catAsksMind,
  catMindAgain,
  rickAsksOpenCell,
  rickAsksRescue,
  rickAsksRescueToBabidi,
  rickRescueWaiting,
} from "@/data/dialogues/citadel";
import {
  rickGivesQuest,
  rickNeedsBabidi,
  rickThanks,
  rickWaiting,
} from "@/data/dialogues/toxicWorld";
import { QUESTS } from "@/data/quests";
import type { CatMindMode } from "@/data/scene/catMind";
import {
  CAT_MIND_QUEST,
  CAT_MIND_ROUTE,
  RESCUE_QUEST,
} from "@/data/scene/citadel";
import type { NewPlace } from "@/data/scene/newPlaces";
import { CAPSULE_CHARACTER, CAPSULE_QUEST } from "@/data/scene/toxicWorld";
import { npcPath } from "@/utils/paths";
import { hasReducedEffects } from "@/utils/reducedEffects";

type Props = {
  place: NewPlace;
};

const LEAVE = "Agora não";
const CALM = "Entrar sem piscar";

/** Quem reduziu os efeitos nem vê a opção que pisca. */
function getMindOptions(): { label: string; mode: CatMindMode | null }[] {
  const calm = { label: CALM, mode: "calm" as const };
  const leave = { label: LEAVE, mode: null };
  return hasReducedEffects()
    ? [calm, leave]
    : [{ label: "Entrar", mode: "flash" as const }, calm, leave];
}

const NAMES = { rickQualquer: "Um Rick qualquer", gatoFalante: "Gato Falante" };

/**
 * Praça da Cidadela (issue #222). Um Rick passa o resgate do Babidi e, com ele
 * no grupo, a missão da cápsula (issue #457).
 */
export function RickWorldPlace({ place }: Props) {
  const { player } = usePlayer();
  const { quests, addQuest } = useQuests();
  const { hasFlag } = useFlags();
  const { navigateWithFade } = useTransitionCtx();
  const [isAskingMind, setIsAskingMind] = useState(false);
  const [popup, setPopup] = useState<string | null>(null);
  const feather = useCrowFeather(place.path, setPopup);

  const isBabidi = player.character === CAPSULE_CHARACTER;
  const talk = getRickTalk({
    rescue: quests.find(({ id }) => id === RESCUE_QUEST),
    capsule: quests.find(({ id }) => id === CAPSULE_QUEST),
    isBabidi,
  });

  const isMortyBeaten = hasFlag("evilMorty");
  const hasCatQuest = quests.some(({ id }) => id === CAT_MIND_QUEST);
  const mindOptions = isAskingMind ? getMindOptions() : [];

  const npcs = useMemo(
    () => [
      createNpc(npcPath("/rick/default.webp"), 6, 7, {
        id: "rickQualquer",
        interaction: (dialogueSystem) => {
          switch (talk) {
            case "askRescue":
              dialogueSystem.start(
                isMortyBeaten
                  ? rickAsksOpenCell
                  : isBabidi
                    ? rickAsksRescueToBabidi
                    : rickAsksRescue,
                () => addQuest(QUESTS[RESCUE_QUEST]),
              );
              return;
            case "askCapsule":
              dialogueSystem.start(rickGivesQuest, () =>
                addQuest(QUESTS[CAPSULE_QUEST]),
              );
              return;
            case "rescueWaiting":
              dialogueSystem.start(
                isMortyBeaten ? rickAsksOpenCell : rickRescueWaiting,
              );
              return;
            case "needsBabidi":
              dialogueSystem.start(rickNeedsBabidi);
              return;
            case "capsuleWaiting":
              dialogueSystem.start(rickWaiting);
              return;
            case "capsuleThanks":
              dialogueSystem.start(rickThanks);
          }
        },
      }),
      createNpc(npcPath("/talkingCat/default.webp"), 11, 7, {
        id: "gatoFalante",
        interaction: (dialogueSystem) =>
          dialogueSystem.start(hasCatQuest ? catMindAgain : catAsksMind, () => {
            if (!hasCatQuest) addQuest(QUESTS[CAT_MIND_QUEST]);
            setIsAskingMind(true);
          }),
      }),
    ],
    [talk, isBabidi, isMortyBeaten, hasCatQuest, addQuest],
  );

  return (
    <NewPlaceScene
      place={place}
      npcs={npcs}
      npcNames={NAMES}
      interactions={feather.interactions}
      interactionLabels={feather.interactionLabels}
      popup={popup}
      setPopup={setPopup}
      renderWorld={feather.render ?? undefined}
    >
      {isAskingMind && (
        <ChoiceBox
          prompt="Entrar na mente do gato? São 5 segundos de imagens piscando muito rápido, o que pode causar crise em quem tem epilepsia fotossensível."
          options={mindOptions.map(({ label }) => label)}
          onSelect={(index) => {
            setIsAskingMind(false);
            const mode = mindOptions[index]?.mode;
            if (mode) {
              navigateWithFade(CAT_MIND_ROUTE, { state: { catMind: mode } });
            }
          }}
        />
      )}
    </NewPlaceScene>
  );
}
