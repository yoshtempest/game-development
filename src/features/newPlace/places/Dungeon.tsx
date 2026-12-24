import { useMemo, useState } from "react";

import { useFlags } from "@/contexts/FlagContext";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";

import { ChoiceBox } from "@/components/Game/Interactions/ChoiceBox";
import { DungeonCells } from "@/components/Game/Scenes/NewPlace/DungeonCells";

import { NewPlaceScene } from "../NewPlaceScene";
import { createNpc } from "@/scenes/shared/factories";
import {
  countDungeonWins,
  isDungeonCellOpen,
} from "@/gameRules/dungeon/dungeonProgress";
import { INTERACTION_LABELS } from "@/data/messages";
import { getNpcDisplayName } from "@/data/npc/displayNames";
import {
  DUNGEON_MONSTERS,
  getDungeonBattleRoute,
  type DungeonMonster,
} from "@/data/scene/dungeon";
import type { NewPlace } from "@/data/scene/newPlaces";
import { npcPath } from "@/utils/paths";

type Props = {
  place: NewPlace;
};

/** Masmorra: uma cela por monstro, abertas em ordem (issue #83). */
export function DungeonPlace({ place }: Props) {
  const { hasFlag } = useFlags();
  const { navigateWithFade } = useTransitionCtx();
  const [popup, setPopup] = useState<string | null>(null);
  const [target, setTarget] = useState<DungeonMonster | null>(null);
  const wins = countDungeonWins(hasFlag);

  const npcs = useMemo(
    () =>
      DUNGEON_MONSTERS.map((monster, index) =>
        createNpc(
          npcPath(`/${monster.npcType}/default.webp`),
          monster.gridX,
          monster.gridY,
          {
            id: monster.npcType,
            interaction: () => {
              if (isDungeonCellOpen(index, wins)) setTarget(monster);
              else setPopup("Cela trancada. Vença a anterior primeiro.");
            },
          },
        ),
      ),
    [wins],
  );

  const labels = useMemo(
    () =>
      Object.fromEntries(
        DUNGEON_MONSTERS.map(({ gridX, gridY }) => [
          `${gridX},${gridY}`,
          INTERACTION_LABELS.INTERACT,
        ]),
      ),
    [],
  );

  return (
    <NewPlaceScene
      place={place}
      npcs={npcs}
      interactionLabels={labels}
      popup={popup}
      setPopup={setPopup}
      renderWorld={(tileSize) => (
        <DungeonCells wins={wins} tileSize={tileSize} />
      )}
    >
      {target && (
        <ChoiceBox
          prompt={`Abrir a cela de ${getNpcDisplayName(target.npcType)} (nv. ${target.level})?`}
          options={["Lutar", "Agora não"]}
          onSelect={(index) => {
            setTarget(null);
            if (index !== 0) return;
            navigateWithFade(getDungeonBattleRoute(target.npcType), {
              state: { npcLevel: target.level },
            });
          }}
        />
      )}
    </NewPlaceScene>
  );
}
