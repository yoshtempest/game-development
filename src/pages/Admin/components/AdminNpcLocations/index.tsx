import { useCompressedStorage } from "@/hooks/useCompressedStorage";
import {
  NO_RICK_PRIME_PROGRESS,
  normalizeRickPrimeProgress,
  type RickPrimeProgress,
} from "@/gameRules/npc/rickPrimePodcast";
import { RICK_PRIME_PODCAST_KEY } from "@/data/storageKeys";

import type { NpcLocationEntry } from "../../npcLocations";
import styles from "./styles.module.css";

type Props = {
  entries: NpcLocationEntry[];
};

export function AdminNpcLocations({ entries }: Props) {
  const [rickProgress, setRickProgress] = useCompressedStorage<RickPrimeProgress>(
    RICK_PRIME_PODCAST_KEY,
    NO_RICK_PRIME_PROGRESS,
    normalizeRickPrimeProgress,
  );

  function resetRickPrime() {
    setRickProgress(NO_RICK_PRIME_PROGRESS);
  }

  return (
    <section className={styles.section}>
      <div className={styles.currentRow}>
        <p className={styles.current}>
          Rick Prime (local atual): <strong>{rickProgress.locationSceneId}</strong>
        </p>
        <button type="button" className={styles.resetButton} onClick={resetRickPrime}>
          Resetar para JomasioEntrance
        </button>
      </div>

      <div className={styles.list}>
        {entries.map((entry, index) => (
          <div
            key={`${entry.route}-${entry.npcId}-${entry.gridX}-${entry.gridY}-${index}`}
            className={styles.row}
          >
            <div className={styles.left}>
              {entry.image ? (
                <img
                  className={styles.avatar}
                  src={entry.image}
                  alt={entry.name}
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <div className={styles.avatarPlaceholder} aria-hidden="true" />
              )}
              <div className={styles.nameBlock}>
                <span className={styles.name}>{entry.name}</span>
                <span className={styles.id}>{entry.npcId}</span>
              </div>
            </div>
            <div className={styles.meta}>
              <span className={styles.route}>{entry.route}</span>
              <span className={styles.pos}>
                x:{entry.gridX} y:{entry.gridY}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
