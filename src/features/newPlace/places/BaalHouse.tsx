import { useMemo, useState } from "react";
import { Navigate } from "react-router";

import { usePlayer } from "@/contexts/PlayerContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";

import { ChoiceBox } from "@/components/Game/Interactions/ChoiceBox";
import { BurningHouse } from "@/components/Game/Scenes/NewPlace/BurningHouse";
import houseStyles from "@/components/Game/Scenes/NewPlace/BurningHouse/styles.module.css";

import { NewPlaceScene } from "../NewPlaceScene";
import { createNpc } from "@/scenes/shared/factories";
import { BOCAINA_ROUTE } from "@/scenes/shared/routes";
import { baalDialogue } from "@/data/dialogues/bocaina/baal";
import {
  BAAL_BATTLE_ROUTE,
  BAAL_CANDLES,
  BAAL_HOUSE_LEVEL,
  BAAL_SPOT,
} from "@/data/scene/baalHouse";
import type { NewPlace } from "@/data/scene/newPlaces";
import { npcPath } from "@/utils/paths";

type Props = {
  place: NewPlace;
};

/** Casa em chamas com Baal no meio; ele oferece a luta (issue #73). */
export function BaalHousePlace({ place }: Props) {
  const { player } = usePlayer();
  const { progress } = useCharacterProgress();
  const { navigateWithFade } = useTransitionCtx();
  const [isAsking, setIsAsking] = useState(false);
  const level = progress[player.character]?.level ?? 1;

  const npcs = useMemo(
    () => [
      createNpc(npcPath("/baal/default.webp"), BAAL_SPOT.x, BAAL_SPOT.y, {
        id: "baal",
        size: 2.4,
        interaction: (dialogueSystem) =>
          dialogueSystem.start(baalDialogue, () => setIsAsking(true)),
      }),
    ],
    [],
  );

  // A porta já segura quem vem andando; isto segura quem digita a URL.
  if (level < BAAL_HOUSE_LEVEL) return <Navigate to={BOCAINA_ROUTE} replace />;

  return (
    <NewPlaceScene
      place={place}
      npcs={npcs}
      solids={BAAL_CANDLES}
      className={houseStyles.room}
      renderWorld={(tileSize) => <BurningHouse tileSize={tileSize} />}
    >
      {isAsking && (
        <ChoiceBox
          prompt="Enfrentar Baal?"
          options={["Lutar", "Sair de fininho"]}
          onSelect={(index) => {
            setIsAsking(false);
            if (index === 0) navigateWithFade(BAAL_BATTLE_ROUTE);
          }}
        />
      )}
    </NewPlaceScene>
  );
}
