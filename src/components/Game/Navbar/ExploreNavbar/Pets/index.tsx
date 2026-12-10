import { useEffect, useRef, useState } from "react";
import { Star } from "lucide-react";
import { elementBadgePath, rankBadgePath } from "@/utils/paths";
import { RANK_COLORS } from "@/data/equipment/definitions";
import { PET_STAR_MAX } from "@/data/characters/pets/petProgress";
import { getNpcElementTypes } from "@/data/types/npcElementTypes";
import { usePetsMenu } from "@/hooks/menu/pets/menu/usePetsMenu";
import { useGameControls } from "@/contexts/GameControlsContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useMenuSFX } from "@/hooks/menu/useMenuSFX";
import { gridMove } from "@/gameRules/menu/navigation";
import {
  petImagePath,
  petFallbackImagePath,
  petStarStyle,
} from "@/utils/character/petVisuals";
import { PetDetail } from "./PetDetail";
import styles from "./styles.module.css";
import { RANKS } from "@/gameRules/rank";
import { ProgressBar } from "@/components/Game/ProgressBar";
import {
  getPetXPToNextLevel,
  getPetClass,
} from "@/utils/character/petProgress";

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
  const selectedIndexRef = useRef(selectedIndex);
  const petsRef = useLatestRef(pets);
  const playMoveRef = useLatestRef(playMove);
  const playCloseRef = useLatestRef(playClose);
  const playSelectRef = useLatestRef(playSelect);
  const pushControlsRef = useLatestRef(pushControls);

  useEffect(() => {
    selectedIndexRef.current = selectedIndex;
  }, [selectedIndex]);

  useEffect(() => {
    if (openPet !== null) return;

    const remove = pushControlsRef.current({
      onUp: () => {
        playMoveRef.current();
        setSelectedIndex((prev) =>
          gridMove(prev, 4, "up", petsRef.current.length),
        );
        return true;
      },
      onDown: () => {
        playMoveRef.current();
        setSelectedIndex((prev) =>
          gridMove(prev, 4, "down", petsRef.current.length),
        );
        return true;
      },
      onLeft: () => {
        playMoveRef.current();
        setSelectedIndex((prev) =>
          gridMove(prev, 4, "left", petsRef.current.length),
        );
        return true;
      },
      onRight: () => {
        playMoveRef.current();
        setSelectedIndex((prev) =>
          gridMove(prev, 4, "right", petsRef.current.length),
        );
        return true;
      },
      onConfirm: () => {
        const entry = petsRef.current[selectedIndexRef.current];
        if (!entry) return true;
        setOpenPet(selectedIndexRef.current);
        playSelectRef.current();
        return true;
      },
      onCancel: () => {
        playCloseRef.current();
        return false;
      },
      blockGlobalOpen: true,
    });
    return remove;
  }, [
    pushControlsRef,
    playMoveRef,
    playCloseRef,
    playSelectRef,
    petsRef,
    selectedIndexRef,
    setSelectedIndex,
    openPet,
  ]);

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
      {pets.map((entry, index) => {
        const isSelected = index === selectedIndex;
        const isEquipped = equippedId === entry.id;
        const stats = statsFor(entry);

        const petNpc = entry.dropNpc ?? entry.id.replace("pet_", "");

        return (
          <div
            key={entry.id}
            className={`${styles.pet} ${!entry.owned ? styles.petLocked : ""} ${
              isEquipped ? styles.equipped : ""
            } ${isSelected ? styles.selected : ""}`}
            onClick={() => openPetAt(index)}
          >
            {isSelected && <span className={`cursor ${styles.cursor}`}>▼</span>}
            {entry.owned && stats && (
              <>
                <div className={styles.progressBar}>
                  <ProgressBar
                    value={stats.xp}
                    max={getPetXPToNextLevel(
                      stats.level,
                      getPetClass(entry.id),
                    )}
                    animationId={`pet-xp-${entry.id}`}
                    level={stats.level}
                  />
                </div>
              </>
            )}

            <div className={styles.imageBox}>
              <img
                loading="lazy"
                decoding="async"
                src={petImagePath(petNpc, stats?.stars ?? 1)}
                alt={entry.name}
                className={styles.petImage}
                style={
                  entry.owned ? petStarStyle(stats?.stars ?? 1) : undefined
                }
                data-fallback={petFallbackImagePath(petNpc)}
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.dataset.fallbackUsed) {
                    img.src = petFallbackImagePath("goat");
                  } else {
                    img.dataset.fallbackUsed = "1";
                    img.src =
                      img.dataset.fallback || petFallbackImagePath("goat");
                  }
                }}
              />
              {entry.owned && newlyUnlockedPetIds.includes(entry.id) && (
                <span className={styles.unlockBadge}>Novo!</span>
              )}
              {entry.owned && stats && (
                <>
                  <div className={styles.starsColumn}>
                    {Array.from({ length: PET_STAR_MAX }, (_, i) => {
                      const star = i + 1;
                      return (
                        <div key={star} className={styles.starChip}>
                          <Star
                            size={12}
                            className={
                              star <= stats.stars
                                ? styles.starFilled
                                : styles.starEmpty
                            }
                          />
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            <div className={styles.flexRow}>
              <h2
                className={styles.name}
                style={{ color: RANK_COLORS[entry.rank] }}
              >
                {entry.name}
              </h2>
              <div className={styles.elementList}>
                {getNpcElementTypes(petNpc).map((element) => (
                  <img
                    loading="lazy"
                    decoding="async"
                    key={element}
                    src={elementBadgePath(`${element.toLowerCase()}.webp`)}
                    alt={element}
                    title={element}
                    className={styles.elementBadge}
                  />
                ))}
              </div>

              <img
                loading="lazy"
                decoding="async"
                className={styles.rankIcon}
                src={rankBadgePath(
                  RANKS.find((rank) => rank.id === entry.rank)?.src ??
                    "wandering.webp",
                )}
              />

              {isEquipped && (
                <span className={styles.equippedBadge}>Equipado</span>
              )}
              {entry.owned && stats && (
                <p className={styles.statsLine}>Nv.{stats.level}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
