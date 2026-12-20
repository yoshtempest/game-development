import { Container } from "@/components/Game/Map/Container";
import Talking from "@/components/Game/Interactions/Talking";
import { RaparigaEncounter } from "@/components/Game/Scenes/Objects/RaparigaEncounter";
import { CAFETERIA_FRIDGE, CAFETERIA_STOVE } from "@/data/containers";
import type { useContainer } from "@/hooks/container/useContainer";
import type { useFoodPlateEncounter } from "@/hooks/scene/foodPlateEncounter/useFoodPlateEncounter";

type ContainerState = ReturnType<typeof useContainer>;
type Encounter = ReturnType<typeof useFoodPlateEncounter>;

type Props = {
  popup: string | null;
  foodPlateEncounter: Encounter;
  fridge: ContainerState;
  stove: ContainerState;
};

/** Modais/overlays da cafeteria: popup, encontro da Rapariga e containers. */
export function CafeteriaOverlays({
  popup,
  foodPlateEncounter,
  fridge,
  stove,
}: Props) {
  return (
    <>
      {popup && <Talking name="Sistema" message={popup} />}

      <RaparigaEncounter
        raparigaState={foodPlateEncounter.raparigaState}
        showChoiceBox={foodPlateEncounter.showChoiceBox}
        handleChoice={foodPlateEncounter.handleChoice}
      />

      <Container
        isOpen={fridge.isOpen}
        label={CAFETERIA_FRIDGE.label}
        cols={CAFETERIA_FRIDGE.cols}
        size={CAFETERIA_FRIDGE.size}
        slots={fridge.slots}
        selectedIndex={fridge.selectedIndex}
        onPickupSlot={fridge.pickAt}
        onClose={fridge.close}
      />

      <Container
        isOpen={stove.isOpen}
        label={CAFETERIA_STOVE.label}
        cols={CAFETERIA_STOVE.cols}
        size={CAFETERIA_STOVE.size}
        slots={stove.slots}
        selectedIndex={stove.selectedIndex}
        onPickupSlot={stove.pickAt}
        onClose={stove.close}
      />
    </>
  );
}
