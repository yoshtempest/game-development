import { useRef, useEffect } from "react";
import { usePetDetail } from "@/hooks/menu/pets/usePetDetail";
import type { PetEntry } from "@/hooks/menu/pets/menu/types";
import { ChoiceBox } from "@/components/Game/Interactions/ChoiceBox";
import { FusionOverlay } from "@/components/Game/Navbar/ExploreNavbar/Pets/FusionOverlay";
import styles from "./styles.module.css";
import { PetDetailHeader } from "./Header";
import { PetArtwork } from "./ArtWork";
import { PetIdentity } from "./Identity";
import { PetAbilities } from "./Abilities";
import { PetAttributes } from "./Attributes";
import { PetStarSelector } from "./StarSelector";
import { PetAffinity } from "./Affinity";
import { PetFeeding } from "./Feeding";

type Props = {
  entry: PetEntry;
  onClose: () => void;
};

export function PetDetail({ entry, onClose }: Props) {
  const {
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
    onClose: handleClose,
  } = usePetDetail({ entry, onClose });

  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!listRef.current) return;
    const el = listRef.current.children[selectedStar - 1] as
      HTMLElement | undefined;
    el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [selectedStar]);

  const petNpc = entry.dropNpc ?? entry.id.replace("pet_", "");
  const eligible = highestEligibleStar();
  const stats =
    hasStar(selectedStar) ? getPetStats(selectedStar) : null;

  return (
    <>
      <div className={`containerOfNavbar ${styles.pokedex}`}>
        <PetDetailHeader name={entry.name} onClose={handleClose} />
        <main className={styles.pokedexContent}>
          {/* Ficha principal */}
          <section className={styles.identitySection}>
            <PetArtwork
              name={entry.name}
              message={message}
              petNpc={petNpc}
              entry={entry}
              selectedStar={selectedStar}
              eligible={eligible}
              isEquipped={isEquipped}
              fusing={!!fusing}
              canFuse={canFuse}
              startFuse={startFuse}
              executeFuse={executeFuse}
              equipPet={equipPet}
              unequipPet={unequipPet}
            />

            <div className={styles.identityInfo}>
              <PetIdentity entry={entry} />

              <PetAttributes entry={entry} petNpc={petNpc} stats={stats} />

              <PetAffinity
                affinity={affinity}
                owned={entry.owned}
                onPet={petCurrentPet}
                onTalk={openTalk}
              />

              {entry.owned && (
                <PetFeeding
                  foods={foods}
                  star={selectedStar}
                  onFeed={feedPet}
                />
              )}
            </div>
          </section>

          <PetAbilities entry={entry} />

          {!evolutionLocked && (
            <PetStarSelector
              selectedStar={selectedStar}
              setSelectedStar={setSelectedStar}
              ownedQtyByStar={ownedQtyByStar}
            />
          )}

        </main>
      </div>

      {talk &&
        (talk.answer ? (
          <ChoiceBox
            key="answer"
            inMenu
            prompt={`${entry.name}: "${talk.answer.reply}"`}
            options={[
              talk.answer.affinity > 0
                ? "Continuar (+1 afinidade)"
                : "Continuar (-1 afinidade)",
            ]}
            onSelect={closeTalk}
          />
        ) : (
          <ChoiceBox
            key="question"
            inMenu
            prompt={`${entry.name}: "${talk.talk.prompt}"`}
            options={talk.talk.options.map(({ text }) => text)}
            onSelect={answerTalk}
          />
        ))}

      {fusing && (
        <FusionOverlay
          entry={entry}
          stars={fusing.stars}
          onComplete={executeFuse}
        />
      )}
    </>
  );
}
