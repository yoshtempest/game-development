import styles from "./styles.module.css";
import { playerPath } from "@/utils/paths";
import { getNpcDisplayName } from "@/data/npc";
import { useVictoryVisibility } from "@/hooks/battle/victory/useVisibility";
import { useVictoryKeyboard } from "@/hooks/battle/victory/useKeyboard";
import { EquipmentDrops } from "@/components/Game/Battle/Drops/Equipment";
import { ItemDrops } from "@/components/Game/Battle/Drops/Item";
import { ChestDrops } from "@/components/Game/Battle/Drops/Chest";
import { TitleProgresses } from "@/components/Game/Battle/TitleProgresses";
import { formatDuration } from "@/utils/formatDuration";
import { ActivePotionDisplay } from "@/components/Game/Battle/ActivePotionDisplay";
import { saveReplay } from "@/data/replays";
import { useRef, useState } from "react";
import type { Props } from "./types";


export function VictoryModal({
  isOpen,
  character,
  enemyType,
  enemyLevel,
  onContinue,
  xpReward,
  rewards,
  skipDelay = false,
  elapsed,
  bestTime,
  getReplayData,
  isAlfa = false,
  titleProgressSnapshot,
}: Props) {
  const isVisible = useVictoryVisibility(isOpen, skipDelay);
  const scrollRef = useRef<HTMLDivElement>(null);
  useVictoryKeyboard(isVisible, onContinue, scrollRef);
  const [replaySaved, setReplaySaved] = useState(false);

  const handleSaveReplay = () => {
    if (!getReplayData) return;
    const data = getReplayData();
    if (data && saveReplay(data)) {
      setReplaySaved(true);
    }
  };

  if (!isVisible) return null;

  return (
    <div className="overlay">
      <div className={`modal ${styles.modal}`}>
        <div className={styles.header}>
          <img
            loading="lazy"
            decoding="async"
            src={playerPath(`/${character}/expressions/default.webp`)}
            alt={character}
            className={styles.characterImage}
          />
          <div>
            <h1>Vitória!</h1>
            <p>
              Você derrotou um {getNpcDisplayName(enemyType, isAlfa)} - nv.
              {enemyLevel}
            </p>

            <div className={styles.timeSection}>
              <p className={styles.timeRow}>
                <span className={styles.timeLabel}>Tempo:</span>
                <span>{formatDuration(elapsed)}</span>
              </p>
              <p className={styles.timeRow}>
                <span className={styles.timeLabel}>Melhor tempo:</span>
                <span>{bestTime > 0 ? formatDuration(bestTime) : "0:00"}</span>
              </p>
            </div>
            <p className={styles.timeRow}>
              <span className={styles.timeLabel}>XP:</span>
              <span>
                {rewards?.xpReward ?? xpReward}
                {rewards?.xpBonusLabel && ` (bônus: ${rewards.xpBonusLabel})`}
              </span>
            </p>
          </div>
        </div>

        <div ref={scrollRef} className={styles.scrollArea}>
          <div className={styles.flexRow}>
            <div className={styles.flexColumn}>
              <ActivePotionDisplay />
              <EquipmentDrops equipmentDrops={rewards?.equipmentDrops ?? []} />
              <ItemDrops itemDrops={rewards?.itemDrops ?? []} />
              <ChestDrops
                chestDrop={rewards?.chestDrop ?? null}
                keyDrop={rewards?.keyDrop ?? null}
              />
              <TitleProgresses titleProgressSnapshot={titleProgressSnapshot} />
              <div className={styles.flexRow}>
                {getReplayData && (
                  <button
                    className={`${styles.button} ${replaySaved ? styles.buttonSaved : ""}`}
                    onClick={handleSaveReplay}
                    disabled={replaySaved}
                  >
                    {replaySaved ? "Replay Salvo!" : "Salvar Replay"}
                  </button>
                )}
                <button className={styles.button} onClick={onContinue}>
                  Continuar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
