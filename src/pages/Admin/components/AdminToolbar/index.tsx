import { Search } from "lucide-react";

import type { Tab } from "../../catalog";
import styles from "./styles.module.css";

type Props = {
  tab: Tab;
  counts: Record<Tab, number>;
  query: string;
  onQueryChange: (query: string) => void;
  onTabChange: (tab: Tab) => void;
  resultCount: number;
  resultLabel: string;
};

const TAB_ENTRIES: readonly { id: Tab; label: string }[] = [
  { id: "items", label: "Itens" },
  { id: "equipment", label: "Equipamentos" },
  { id: "pets", label: "Pets" },
  { id: "npcs", label: "NPCs no Mapa" },
  { id: "quests", label: "Missões" },
  { id: "characters", label: "Personagens" },
  { id: "yvelWeapons", label: "Armas do Yvel" },
];

/** Abas do catálogo, busca e contador de resultados. */
export function AdminToolbar({
  tab,
  counts,
  query,
  onQueryChange,
  onTabChange,
  resultCount,
  resultLabel,
}: Props) {
  return (
    <div className={styles.toolbar}>
      <div className={styles.tabs} role="tablist" aria-label="Catálogo">
        {TAB_ENTRIES.map((entry) => (
          <button
            key={entry.id}
            className={`${styles.tab} ${
              tab === entry.id ? styles.tabActive : ""
            }`}
            type="button"
            role="tab"
            aria-selected={tab === entry.id}
            onClick={() => onTabChange(entry.id)}
          >
            {entry.label}
            <span className={styles.tabCount}>{counts[entry.id]}</span>
          </button>
        ))}
      </div>

      <label className={styles.search}>
        <Search size="1em" aria-hidden="true" />
        <input
          className={styles.searchInput}
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Pesquisar pelo nome..."
          aria-label="Pesquisar pelo nome"
          autoFocus
        />
      </label>

      <span className={styles.resultCount}>
        {resultCount} {resultLabel}
      </span>
    </div>
  );
}
