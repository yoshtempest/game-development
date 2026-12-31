import { useMemo, useState } from "react";

import { useFlags } from "@/contexts/FlagContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";
import { ChoiceBox } from "@/components/Game/Interactions/ChoiceBox";
import {
  manimLabDoneDialogue,
  manimLabPostBattleDialogue,
  manimLabPreBattleDialogue,
} from "@/data/dialogues/hall/pandemony/remedy";
import type { NewPlace } from "@/data/scene/newPlaces";
import { createNpc } from "@/scenes/shared/factories";
import { npcPath } from "@/utils/paths";

import { NewPlaceScene } from "../NewPlaceScene";

type Props = {
  place: NewPlace;
};

/**
 * Laboratório Secreto do Manim (#928), acessível pela Passagem Secreta da
 * Biblioteca. Derrotar o Manim libera os remédios necessários para a Maurão.
 */
export function SecretLabPlace({ place }: Props) {
  const { hasFlag, setFlag } = useFlags();
  const { npcGiveItem, hasItem } = useInventory();
  const { navigateWithFade } = useTransitionCtx();
  const [rematchOpen, setRematchOpen] = useState(false);

  const defeatedManim = hasFlag("manim");
  const gotRemedy = hasFlag("got_manim_remedy") || hasItem("manim_remedy");

  const npcs = useMemo(
    () => [
      createNpc(npcPath("/manim/default.webp"), 8, 6, {
        id: "manim",
        interaction: (dialogueSystem) => {
          if (!defeatedManim) {
            dialogueSystem.start(manimLabPreBattleDialogue, () => {
              navigateWithFade("/battle/manim");
            });
            return;
          }
          if (!gotRemedy) {
            dialogueSystem.start(manimLabPostBattleDialogue, () => {
              npcGiveItem(
                "manim_remedy",
                "Manim",
                npcPath("/manim/default.webp"),
              );
              setFlag("got_manim_remedy");
            });
            return;
          }
          dialogueSystem.start(manimLabDoneDialogue, () => {
            setRematchOpen(true);
          });
        },
      }),
    ],
    [defeatedManim, gotRemedy, navigateWithFade, npcGiveItem, setFlag],
  );

  return (
    <NewPlaceScene
      place={place}
      npcs={npcs}
      npcNames={{ manim: "Manim" }}
    >
      {rematchOpen && (
        <ChoiceBox
          prompt="Lutar contra Manim novamente?"
          options={["Lutar", "Agora não"]}
          onSelect={(index) => {
            setRematchOpen(false);
            if (index === 0) navigateWithFade("/battle/manim");
          }}
        />
      )}
    </NewPlaceScene>
  );
}
