import { useEffect, useMemo, useState } from "react";
import { useGameControls } from "@/contexts/GameControlsContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useEquipment } from "@/contexts/Navbar/EquipmentContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { usePetProgress } from "@/contexts/Progress/PetProgressContext";
import { useMenuSFX } from "@/hooks/menu/useMenuSFX";
import { useLatestRef } from "@/hooks/useLatestRef";
import {
  PET_MAX_LEVEL,
  enhanceFromPetStars,
  petStarsFromEnhance,
} from "@/data/characters/pets/petProgress";
import { listPetFoods, type PetFood } from "@/gameRules/pets/feeding";
import { ITEMS } from "@/data/items";
import { canPetEvolve } from "@/gameRules/pets/evolution";
import type { PetEntry } from "@/hooks/menu/pets/menu/types";
import type { EquippedItemInfo } from "@/utils/types/player/equipment";
import {
  PETTING_MESSAGES,
  canFusePet,
  highestEligibleStarFor,
  ownedPetQtyByStar,
} from "./petDetailHelpers";
import { usePetTalk } from "./usePetTalk";
import { usePetDetailControls } from "./usePetDetailControls";

type Props = {
  entry: PetEntry;
  onClose: () => void;
};

export function usePetDetail({ entry, onClose }: Props) {
  const { player } = usePlayer();
  const character = player.character;
  const { equip, unequip, fusePets, getEquippedInfo } = useEquipment();
  const {
    getPetProgress,
    addPetXP,
    resetPetProgress,
    getPetAffinity,
    petPet,
  } = usePetProgress();
  const { items, removeItem } = useInventory();
  const { playMove, playSelect, playClose } = useMenuSFX();
  const { pushControls } = useGameControls();
  const pushControlsRef = useLatestRef(pushControls);

  const equippedInfo: EquippedItemInfo | null = getEquippedInfo(
    character,
    "pet",
  );
  const isEquipped = equippedInfo?.id === entry.id;

  const [selectedStar, setSelectedStar] = useState(1);
  const [message, setMessage] = useState<string | null>(null);
  const [fusing, setFusing] = useState<{ stars: number } | null>(null);

  const selectedStarRef = useLatestRef(selectedStar);
  const fusingRef = useLatestRef(fusing);
  const onCloseRef = useLatestRef(onClose);
  const entryRef = useLatestRef(entry);
  const equippedInfoRef = useLatestRef(equippedInfo);
  const equipRef = useLatestRef(equip);
  const unequipRef = useLatestRef(unequip);
  const fusePetsRef = useLatestRef(fusePets);
  const resetPetProgressRef = useLatestRef(resetPetProgress);
  const playMoveRef = useLatestRef(playMove);
  const playSelectRef = useLatestRef(playSelect);
  const playCloseRef = useLatestRef(playClose);

  const evolutionLocked = !canPetEvolve(entry.rank);
  const affinity = getPetAffinity(entry.id);
  const foods = useMemo(() => listPetFoods(items), [items]);

  function highestEligibleStar(): number {
    return highestEligibleStarFor(entryRef.current);
  }

  function getPetStats(stars: number) {
    const progress = getPetProgress(entryRef.current.id, stars);
    return {
      stars,
      level: progress.level,
      xp: progress.xp,
    };
  }

  /** Pets abaixo de Lendário não evoluem (#503), mesmo com cópias de sobra. */
  function canFuse(): boolean {
    return canFusePet(entryRef.current, evolutionLocked);
  }

  function petCurrentPet() {
    if (!entryRef.current.owned) return;
    const outcome = petPet(entryRef.current.id);
    if (outcome === "dailyLimit") playCloseRef.current();
    else playSelectRef.current();
    setMessage(PETTING_MESSAGES[outcome]);
  }

  const { talk, openTalk, answerTalk, closeTalk } = usePetTalk({
    petId: entry.id,
    affinity,
    onTired: () => {
      playClose();
      setMessage("Já conversamos bastante hoje. Volta amanhã!");
    },
  });

  function ownedQtyByStar(star: number): number {
    return ownedPetQtyByStar(entryRef.current, star);
  }

  /** O pet equipado sai da coleção, mas continua sendo do jogador. */
  function hasStar(star: number): boolean {
    const equippedHere =
      isEquipped &&
      equippedInfo !== null &&
      petStarsFromEnhance(equippedInfo.enhance) === star;
    return equippedHere || ownedQtyByStar(star) > 0;
  }

  function feedPet(food: PetFood) {
    if (!hasStar(selectedStar)) {
      playClose();
      setMessage("Sem cópias desta estrela na coleção!");
      return;
    }
    if (getPetProgress(entry.id, selectedStar).level >= PET_MAX_LEVEL) {
      playClose();
      setMessage("Seu pet já está no nível máximo!");
      return;
    }
    removeItem(food.id);
    addPetXP(entry.id, selectedStar, food.xp);
    playSelect();
    setMessage(`Comeu ${ITEMS[food.id].name}! +${food.xp} XP`);
  }

  function equipPet() {
    const stars = selectedStarRef.current;
    const qty = ownedQtyByStar(stars);
    if (qty < 1) {
      playCloseRef.current();
      setMessage("Sem cópias desta estrela na coleção!");
      return;
    }
    // Equipa esta estrela, consumindo uma unidade.
    // Se já houvesse um pet equipado neste slot, ele volta para a coleção.
    equipRef.current(
      character,
      entryRef.current.id,
      enhanceFromPetStars(stars),
    );
    playSelectRef.current();
    setMessage(`equipado (★${stars})`);
  }

  function unequipPet() {
    unequipRef.current(character, "pet");
    playSelectRef.current();
    setMessage(`desequipado`);
  }

  function startFuse(stars: number) {
    if (!canFuse()) return;
    setFusing({ stars });
    playSelectRef.current();
  }

  function executeFuse() {
    const current = fusingRef.current;
    if (!current) return;
    const stars = current.stars;
    const ok = fusePetsRef.current(character, entryRef.current.id, stars);
    if (!ok) {
      playCloseRef.current();
      setFusing(null);
      setMessage("Falha na fusão!");
      return;
    }
    resetPetProgressRef.current(entryRef.current.id, stars + 1);
    setFusing(null);
    playSelectRef.current();
    setMessage(`Fusão concluída! ★${stars} → ★${stars + 1}`);
  }

  const equipPetRef = useLatestRef(equipPet);
  const unequipPetRef = useLatestRef(unequipPet);
  const executeFuseRef = useLatestRef(executeFuse);

  const cancelRef = useLatestRef(() => {
    if (fusingRef.current) {
      setFusing(null);
      playCloseRef.current();
      return true;
    }
    onCloseRef.current();
    return true;
  });

  usePetDetailControls({
    pushControlsRef,
    playMoveRef,
    setSelectedStar,
    fusingRef,
    executeFuseRef,
    equippedInfoRef,
    entryRef,
    unequipPetRef,
    equipPetRef,
    cancelRef,
  });

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  return {
    selectedStar,
    setSelectedStar,
    message,
    fusing,
    isEquipped,
    canFuse,
    evolutionLocked,
    affinity,
    petCurrentPet,
    talk,
    openTalk,
    answerTalk,
    closeTalk,
    foods,
    feedPet,
    hasStar,
    highestEligibleStar,
    ownedQtyByStar,
    getPetStats,
    equipPet,
    unequipPet,
    startFuse,
    executeFuse,
    onClose: cancelRef.current,
  };
}
