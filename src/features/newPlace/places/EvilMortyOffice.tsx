import { useEffect, useMemo, useState } from "react";

import { useFlags } from "@/contexts/FlagContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";

import { ChoiceBox } from "@/components/Game/Interactions/ChoiceBox";
import { BabidiCell } from "@/components/Game/Scenes/NewPlace/BabidiCell";

import { useCrowFeather } from "@/hooks/scene/newPlace/useCrowFeather";
import { NewPlaceScene } from "../NewPlaceScene";
import { createNpc } from "@/scenes/shared/factories";
import {
  babidiFreed,
  doofusJerryDialogue,
  doofusJerryGivesGun,
  doofusJerryRematch,
  evilMortyDialogue,
  evilMortyRematch,
} from "@/data/dialogues/citadel";
import { QUESTS } from "@/data/quests";
import {
  BABIDI_CELL,
  DOOFUS_JERRY_BATTLE_ROUTE,
  EVIL_MORTY_BATTLE_ROUTE,
  RESCUE_QUEST,
} from "@/data/scene/citadel";
import type { NewPlace } from "@/data/scene/newPlaces";
import { npcPath, playerPath } from "@/utils/paths";

type Props = {
  place: NewPlace;
};

const PORTAL_GUN = "portalGun";

/**
 * Gabinete de quem manda na Cidadela. Vencer o Evil Morty abre a cela do
 * Babidi; na visita seguinte a cadeira é do Doofus Jerry, que perde a Portal
 * Gun junto com a luta.
 */
export function EvilMortyOfficePlace({ place }: Props) {
  const { hasFlag, setFlag } = useFlags();
  const { quests, addQuest, updateProgress } = useQuests();
  const { hasItem, addItem } = useInventory();
  const { navigateWithFade } = useTransitionCtx();
  const [popup, setPopup] = useState<string | null>(null);
  const [rematchRoute, setRematchRoute] = useState<string | null>(null);
  const feather = useCrowFeather(place.path, setPopup);

  const isBeaten = hasFlag("evilMorty");
  const isJerryRuling = isBeaten && hasFlag("doofusJerryRules");
  const isJerryBeaten = hasFlag("doofusJerry");
  const gotGun = hasFlag("got_portal_gun");
  const hasGun = hasItem(PORTAL_GUN);
  const quest = quests.find(({ id }) => id === RESCUE_QUEST);
  const hasQuest = quest !== undefined;
  const isFreed = quest?.completed === true;

  // A luta devolve o jogador para cá. Mochila cheia não perde a arma: ela
  // espera a próxima visita ou a conversa com o Jerry.
  // Um instante depois: com a página aberta já aqui, o carregamento do save
  // repõe a mochila e apagaria a arma recém-entregue.
  useEffect(() => {
    if (!isJerryBeaten || gotGun) return;
    const id = setTimeout(() => {
      if (hasGun || addItem({ id: PORTAL_GUN })) {
        setFlag("got_portal_gun");
        setPopup(
          "Doofus Jerry largou a Portal Gun! Use pela mochila para viajar aos lugares em que você já esteve.",
        );
      } else {
        setPopup("Sua mochila está cheia. Abra espaço e fale com o Doofus Jerry.");
      }
    }, 300);
    return () => clearTimeout(id);
  }, [isJerryBeaten, gotGun, hasGun, addItem, setFlag]);

  const npcs = useMemo(
    () => [
      // Os dois sentam no mesmo tile: trocar um pelo outro não muda o mapa.
      isJerryRuling
        ? createNpc(npcPath("/doofusJerry/default.webp"), 8, 7, {
            id: "doofusJerry",
            interaction: (dialogueSystem) => {
              if (!isJerryBeaten)
                dialogueSystem.start(doofusJerryDialogue, () =>
                  navigateWithFade(DOOFUS_JERRY_BATTLE_ROUTE),
                );
              else if (!hasGun)
                dialogueSystem.start(doofusJerryGivesGun, () => {
                  if (addItem({ id: PORTAL_GUN }, { showToast: true }))
                    setFlag("got_portal_gun");
                  else setPopup("Sua mochila está cheia.");
                });
              else
                dialogueSystem.start(doofusJerryRematch, () =>
                  setRematchRoute(DOOFUS_JERRY_BATTLE_ROUTE),
                );
            },
          })
        : createNpc(npcPath("/evilMorty/default.webp"), 8, 7, {
            id: "evilMorty",
            interaction: (dialogueSystem) => {
              if (isBeaten)
                dialogueSystem.start(evilMortyRematch, () =>
                  setRematchRoute(EVIL_MORTY_BATTLE_ROUTE),
                );
              else
                dialogueSystem.start(evilMortyDialogue, () =>
                  navigateWithFade(EVIL_MORTY_BATTLE_ROUTE),
                );
            },
          }),
      createNpc(
        playerPath("/babidi/movement/down.webp"),
        BABIDI_CELL.x,
        BABIDI_CELL.y,
        {
          id: "babidi",
          // Solto, ele só some: tirá-lo da lista mudaria o mapa e devolveria
          // o jogador à entrada.
          hidden: isFreed,
          interaction: isFreed
            ? undefined
            : (dialogueSystem) => {
                if (!isBeaten) {
                  setPopup("A cela está trancada. A chave está com o Evil Morty.");
                  return;
                }
                dialogueSystem.start(babidiFreed, () => {
                  // Quem veio direto, sem falar com o Rick, também salvou.
                  if (!hasQuest) addQuest(QUESTS[RESCUE_QUEST]);
                  updateProgress(RESCUE_QUEST, 1);
                  setFlag("babidiUnlocked");
                });
              },
        },
      ),
    ],
    [
      isBeaten,
      isJerryRuling,
      isJerryBeaten,
      hasGun,
      addItem,
      isFreed,
      hasQuest,
      addQuest,
      updateProgress,
      setFlag,
      navigateWithFade,
    ],
  );

  return (
    <NewPlaceScene
      place={place}
      npcs={npcs}
      npcNames={{
        evilMorty: "Evil Morty",
        doofusJerry: "Doofus Jerry",
        babidi: isFreed ? undefined : "Babidi",
      }}
      interactions={feather.interactions}
      interactionLabels={feather.interactionLabels}
      popup={popup}
      setPopup={setPopup}
      renderWorld={(tileSize) => (
        <>
          <BabidiCell {...BABIDI_CELL} tileSize={tileSize} isOpen={isFreed} />
          {feather.render?.(tileSize)}
        </>
      )}
    >
      {rematchRoute && (
        <ChoiceBox
          prompt="Lutar de novo?"
          options={["Lutar", "Agora não"]}
          onSelect={(index) => {
            setRematchRoute(null);
            if (index === 0) navigateWithFade(rematchRoute);
          }}
        />
      )}
    </NewPlaceScene>
  );
}
