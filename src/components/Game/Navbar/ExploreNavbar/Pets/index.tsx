import { useRef, useState } from "react";

import { usePetsMenu } from "@/hooks/menu/pets/menu/usePetsMenu";
import { useGameControls } from "@/contexts/GameControlsContext";
import { useMenuSFX } from "@/hooks/menu/useMenuSFX";
import { PetDetail } from "./PetDetail";
import { PetCard } from "./PetCard";
import { usePetsGridControls } from "./usePetsGridControls";
import styles from "./styles.module.css";

/**
 * Grade de pets do menu de exploração.
 *
 * As estrelas do card representam o estágio atual do pet (`stats.stars`, o
 * maior estágio possuído): todas até ele ficam coloridas. Colorir por
 * `qtyByStar` deixava só a estrela do estágio atual acesa depois de uma
 * fusão, porque a fusão consome as cópias dos estágios anteriores.
 */
export function Pets() {
  const listRef = useRef<HTMLDivElement | null>(null);
  const { pushControls } = useGameControls();
  const { playMove, playClose, playSelect } = useMenuSFX();

  const {
    pets,
    equippedId,
    selectedIndex,
    setSelectedIndex,
    newlyUnlockedPetIds,
    statsFor,
  } = usePetsMenu(true, listRef);

  const [openPet, setOpenPet] = useState<number | null>(null);

  usePetsGridControls({
    openPet,
    pets,
    selectedIndex,
    setSelectedIndex,
    setOpenPet,
    playMove,
    playClose,
    playSelect,
    pushControls,
  });

  // Clique/toque abre a ficha do pet; o teclado continua usando a camada.
  const openPetAt = (index: number) => {
    if (!pets[index]) return;
    setSelectedIndex(index);
    setOpenPet(index);
    playSelect();
  };

  if (openPet !== null) {
    const entry = pets[openPet];
    if (!entry) {
      setOpenPet(null);
      return null;
    }
    // O PetDetail já monta o card; o wrapper do navbar também faria isso.
    return <PetDetail entry={entry} onClose={() => setOpenPet(null)} />;
  }

  return (
    <div ref={listRef} className={`containerOfNavbar ${styles.petsContainer}`}>
      {pets.map((entry, index) => (
        <PetCard
          key={entry.id}
          entry={entry}
          index={index}
          isSelected={index === selectedIndex}
          isEquipped={equippedId === entry.id}
          stats={statsFor(entry)}
          newlyUnlocked={newlyUnlockedPetIds.includes(entry.id)}
          onOpen={openPetAt}
        />
      ))}
    </div>
  );
}
