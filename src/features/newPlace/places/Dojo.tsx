import { useMemo } from "react";

import { useFlags } from "@/contexts/FlagContext";

import { NewPlaceScene } from "../NewPlaceScene";
import { createNpc } from "@/scenes/shared/factories";
import { countDungeonWins } from "@/gameRules/dungeon/dungeonProgress";
import { getRenatoDialogue } from "@/data/dialogues/bocaina/renato";
import type { NewPlace } from "@/data/scene/newPlaces";
import { npcPath } from "@/utils/paths";

type Props = {
  place: NewPlace;
};

/** Dojô de Bocaina, com o Renato e a descida para a masmorra (issue #83). */
export function DojoPlace({ place }: Props) {
  const { hasFlag } = useFlags();
  const wins = countDungeonWins(hasFlag);

  const npcs = useMemo(
    () => [
      createNpc(npcPath("/renato/default.webp"), 8, 7, {
        id: "renato",
        interaction: (dialogueSystem) =>
          dialogueSystem.start(getRenatoDialogue(wins)),
      }),
    ],
    [wins],
  );

  return <NewPlaceScene place={place} npcs={npcs} />;
}
