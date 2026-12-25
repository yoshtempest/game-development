import type { CharacterId } from "@/data/characters/list";
import type { CharacterOption } from "@/utils/types/player/character";
import { playerPath } from "@/utils/paths";
import type { AdminItem } from "../../catalog";

import styles from "./styles.module.css";

type Props = {
  characters: CharacterOption[];
  selectedCharacter: CharacterId;
  onSelectCharacter: (id: CharacterId) => void;
  onUnlock: () => void;
  onPreviewCard: (id: CharacterId) => void;
  xpAmount: string;
  onXpAmountChange: (value: string) => void;
  onGrantXp: () => void;
  itemId: ItemId;
  onItemIdChange: (id: ItemId) => void;
  onGiveItem: () => void;
  questId: string;
  onQuestIdChange: (id: string) => void;
  onGiveQuest: () => void;
  items: AdminItem[];
  quests: Quest[];
};

export function AdminCharacters({
  characters,
  selectedCharacter,
  onSelectCharacter,
  onUnlock,
  onPreviewCard,
  xpAmount,
  onXpAmountChange,
  onGrantXp,
  itemId,
  onItemIdChange,
  onGiveItem,
  questId,
  onQuestIdChange,
  onGiveQuest,
  items,
  quests,
}: Props) {
  const selected = characters.find((c) => c.image === selectedCharacter) ?? characters[0];

  return (
    <section className={styles.section}>
      <div className={styles.grid}>
        {characters.map((character) => (
          <button
            key={character.image}
            type="button"
            className={`${styles.card} ${selectedCharacter === character.image ? styles.cardActive : ""}`}
            onClick={() => onSelectCharacter(character.image)}
          >
            <img
              className={styles.avatar}
              src={playerPath(`/${character.image}/expressions/default.webp`)}
              alt={character.name}
              loading="lazy"
              decoding="async"
            />
            <span className={styles.name}>{character.name}</span>
            <span className={styles.id}>{character.image}</span>
          </button>
        ))}
      </div>

      {selected && (
        <div className={styles.actions}>
          <h3 className={styles.actionsTitle}>
            Conceder para: {selected.name} ({selected.image})
          </h3>

          <div className={styles.actionRow}>
            <span className={styles.label}>Carta</span>
            <button type="button" className={styles.button} onClick={onUnlock}>
              Desbloquear
            </button>
            <button
              type="button"
              className={styles.button}
              onClick={() => onPreviewCard(selected.image)}
            >
              Ver carta
            </button>
          </div>

          <div className={styles.actionRow}>
            <label className={styles.label}>XP</label>
            <input
              className={styles.input}
              type="number"
              min={1}
              placeholder="Quantidade de XP"
              value={xpAmount}
              onChange={(e) => onXpAmountChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") onGrantXp();
              }}
            />
            <button type="button" className={styles.button} onClick={onGrantXp}>
              Dar XP
            </button>
          </div>

          <div className={styles.actionRow}>
            <label className={styles.label}>Item</label>
            <select
              className={styles.select}
              value={itemId}
              onChange={(e) => onItemIdChange(e.target.value as ItemId)}
            >
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.id})
                </option>
              ))}
            </select>
            <button type="button" className={styles.button} onClick={onGiveItem}>
              Dar item
            </button>
          </div>

          <div className={styles.actionRow}>
            <label className={styles.label}>Missão</label>
            <select
              className={styles.select}
              value={questId}
              onChange={(e) => onQuestIdChange(e.target.value)}
            >
              {quests.map((quest) => (
                <option key={quest.id} value={quest.id}>
                  {quest.name} ({quest.id})
                </option>
              ))}
            </select>
            <button type="button" className={styles.button} onClick={onGiveQuest}>
              Dar missão
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
