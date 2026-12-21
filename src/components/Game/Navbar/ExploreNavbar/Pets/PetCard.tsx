import { Star } from "lucide-react";

import { ProgressBar } from "@/components/Game/ProgressBar";

import { PET_STAR_MAX } from "@/data/characters/pets/petProgress";
import { RANK_COLORS } from "@/data/equipment/definitions";
import { getNpcElementTypes } from "@/data/types/npcElementTypes";
import type { PetEntry } from "@/hooks/menu/pets/menu/types";
import {
  petFallbackImagePath,
  petImagePath,
  petStarStyle,
} from "@/utils/character/petVisuals";
import { getPetClass, getPetXPToNextLevel } from "@/utils/character/petProgress";
import { elementBadgePath, rankBadgePath } from "@/utils/paths";
import { RANKS } from "@/gameRules/rank";

import styles from "./styles.module.css";

type PetStats = {
  stars: number;
  level: number;
  xp: number;
};

type Props = {
  entry: PetEntry;
  index: number;
  isSelected: boolean;
  isEquipped: boolean;
  stats: PetStats | null;
  newlyUnlocked: boolean;
  onOpen: (index: number) => void;
};

/** Card de um pet na grade do menu de exploração. */
export function PetCard({
  entry,
  index,
  isSelected,
  isEquipped,
  stats,
  newlyUnlocked,
  onOpen,
}: Props) {
  const petNpc = entry.dropNpc ?? entry.id.replace("pet_", "");

  return (
    <div
      className={`${styles.pet} ${!entry.owned ? styles.petLocked : ""} ${
        isEquipped ? styles.equipped : ""
      } ${isSelected ? styles.selected : ""}`}
      onClick={() => onOpen(index)}
    >
      {isSelected && <span className={`cursor ${styles.cursor}`}>▼</span>}
      {entry.owned && stats && (
        <>
          <div className={styles.progressBar}>
            <ProgressBar
              value={stats.xp}
              max={getPetXPToNextLevel(stats.level, getPetClass(entry.id))}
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
          style={entry.owned ? petStarStyle(stats?.stars ?? 1) : undefined}
          data-fallback={petFallbackImagePath(petNpc)}
          onError={(e) => {
            const img = e.currentTarget;
            if (img.dataset.fallbackUsed) {
              img.src = petFallbackImagePath("goat");
            } else {
              img.dataset.fallbackUsed = "1";
              img.src = img.dataset.fallback || petFallbackImagePath("goat");
            }
          }}
        />
        {entry.owned && newlyUnlocked && (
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
        <h2 className={styles.name} style={{ color: RANK_COLORS[entry.rank] }}>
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

        {isEquipped && <span className={styles.equippedBadge}>Equipado</span>}
        {entry.owned && stats && (
          <p className={styles.statsLine}>Nv.{stats.level}</p>
        )}
      </div>
    </div>
  );
}
