import type { Dispatch, SetStateAction } from "react";

import type { PetState } from "@/hooks/battle/player/pets/pet/types";
import type { BattleLootBag } from "@/utils/types/battle/loot";

import {
  PET_BAG_REACH,
  getNearestOpenBag,
  isWithinPickupRadius,
} from "./helpers";

export type PetFetchPhase = "idle" | "toBag" | "dragBack";
type ActivePet = NonNullable<PetState>;

type Params = {
  bags: BattleLootBag[];
  pet: ActivePet;
  playerX: number;
  playerY: number;
  step: number;
  fetchPhaseRef: { current: PetFetchPhase };
  targetBagIdRef: { current: number | null };
  setPet: Dispatch<SetStateAction<PetState>>;
  setBags: Dispatch<SetStateAction<BattleLootBag[]>>;
  collectBag: (id: number) => void;
};

function stepPetToward(
  pet: ActivePet,
  targetX: number,
  targetY: number,
  step: number,
): ActivePet {
  const dx = targetX - pet.x;
  const dy = targetY - pet.y;
  const dist = Math.hypot(dx, dy);
  const nextX = dist <= step ? targetX : pet.x + (dx / dist) * step;
  const nextY = dist <= step ? targetY : pet.y + (dy / dist) * step;
  return {
    ...pet,
    x: nextX,
    y: nextY,
    direction: dx > 0 ? "right" : "left",
    state: "walk",
  };
}

/**
 * Um passo da coleta automática do pet: escolhe a mochila aberta mais próxima,
 * caminha até ela, arrasta de volta até o player e coleta ao chegar. Os refs
 * de fase/alvo são mutados no lugar, como no tick original.
 */
export function runPetFetchStep({
  bags,
  pet,
  playerX,
  playerY,
  step,
  fetchPhaseRef,
  targetBagIdRef,
  setPet,
  setBags,
  collectBag,
}: Params): void {
  if (
    fetchPhaseRef.current === "idle" &&
    bags.some((b) => b.state === "open")
  ) {
    const target = getNearestOpenBag(bags, pet.x, pet.y);
    if (target) {
      targetBagIdRef.current = target.id;
      fetchPhaseRef.current = "toBag";
    }
  }

  if (fetchPhaseRef.current === "toBag" && targetBagIdRef.current != null) {
    const targetBag = bags.find(
      (b) => b.id === targetBagIdRef.current && b.state === "open",
    );
    if (!targetBag) {
      fetchPhaseRef.current = "idle";
      targetBagIdRef.current = null;
    } else {
      const dx = targetBag.x - pet.x;
      const dy = targetBag.y - pet.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= PET_BAG_REACH) {
        setBags((prev) =>
          prev.map((b) =>
            b.id === targetBag.id ? { ...b, state: "beingDragged" } : b,
          ),
        );
        fetchPhaseRef.current = "dragBack";
        setPet((prev) => (prev ? { ...prev, state: "idle" } : prev));
      } else {
        setPet(stepPetToward(pet, targetBag.x, targetBag.y, step));
      }
    }
  }

  if (fetchPhaseRef.current === "dragBack" && targetBagIdRef.current != null) {
    const dragBag = bags.find((b) => b.id === targetBagIdRef.current);
    if (dragBag) {
      if (isWithinPickupRadius(dragBag, playerX, playerY)) {
        collectBag(dragBag.id);
        fetchPhaseRef.current = "idle";
        targetBagIdRef.current = null;
        setPet((prev) => (prev ? { ...prev, state: "idle" } : prev));
      } else {
        const nextPet = stepPetToward(pet, playerX, playerY, step);
        setPet(nextPet);
        setBags((prev) =>
          prev.map((b) =>
            b.id === dragBag.id ? { ...b, x: nextPet.x, y: nextPet.y } : b,
          ),
        );
      }
    } else {
      fetchPhaseRef.current = "idle";
      targetBagIdRef.current = null;
    }
  }
}
