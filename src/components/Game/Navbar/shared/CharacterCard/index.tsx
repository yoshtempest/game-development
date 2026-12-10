import styles from "./styles.module.css";
import { ProgressBar } from "@/components/Game/ProgressBar";
import { playerPath, elementBadgePath, rankBadgePath, navbarIconPath } from "@/utils/paths";
import { getRank, formatRank, srcRank } from "@/gameRules/rank";
import { getCharacterElementTypes } from "@/data/types/characterElementTypes";
import { usePlayer } from "@/contexts/PlayerContext";
import { getXPToNextLevel } from "@/utils/character/progress";
import type { CharacterOption } from "@/utils/types/player/character";

type CharacterProgress = {
  xp: number;
  level: number;
};

type CharacterCardProps = {
  character: CharacterOption;
  isSelected: boolean;
  progress: CharacterProgress;
  /** Seleciona e equipa o personagem (clique/toque direto no card). */
  onSelect?: () => void;
  /** Abre o Status deste personagem. */
  onShowStatus?: (characterId: CharacterId) => void;
};

export function CharacterCard({
  character,
  isSelected,
  progress,
  onSelect,
  onShowStatus,
}: CharacterCardProps) {
  const { player } = usePlayer();
  const isEquipped = player.character === character.image;
  const xpNeeded = getXPToNextLevel(progress.level);

  return (
    <div
      className={`${styles.character} ${
        !character.selectable ? styles.characterDisabled : ""
      } ${isSelected ? styles.selected : ""}`}
      onClick={character.selectable ? onSelect : undefined}
    >
      {isSelected && <span className={`cursor ${styles.cursor}`}>▼</span>}

      <img
        loading="lazy"
        decoding="async"
        src={
          isEquipped
            ? playerPath(`/${character.image}/expressions/victory.webp`)
            : playerPath(`/${character.image}/expressions/default.webp`)
        }
        className={styles.characterImage}
        alt={character.name}
      />
      <div className={styles.flexColumn}>
        <h2 className={styles.text}>
          <span className={styles.levelRow}>
            {character.selectable
              ? `${character.name} - Nv.${progress.level}`
              : "???"}
            {character.selectable &&
              getCharacterElementTypes(character.image)?.map((element) => (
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
          </span>
        </h2>
        {character.selectable && (
          <div className={styles.rankRow}>
            <img
              loading="lazy"
              decoding="async"
              src={rankBadgePath(srcRank(getRank(progress.level)))}
              className={styles.rankBadge}
            />
            <p className={styles.rank}>{formatRank(getRank(progress.level))}</p>
          </div>
        )}

        <div className={styles.progressContainer}>
          <ProgressBar
            value={progress.xp}
            max={xpNeeded}
            animationId={`char-xp-${character.image}`}
            level={progress.level}
          />
        </div>
        <p className={styles.text}>
          {progress.xp} / {xpNeeded} XP
        </p>
        {isEquipped && <p className={styles.inUse}>Em uso</p>}
        {onShowStatus && character.selectable && (
          <button
            onClick={(event) => {
              // O card equipa o personagem ao clique; o Status só inspeciona.
              event.stopPropagation();
              onShowStatus(character.image);
            }}
          >
            <img src={navbarIconPath("status.webp")} />
            Status
          </button>
        )}
      </div>
    </div>
  );
}
