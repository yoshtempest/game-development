import { useMemo, useState } from "react";

import { NPC_LOCATIONS } from "../../npcLocations";
import styles from "./styles.module.css";

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function AdminNpcLocations() {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const term = normalize(query.trim());
    if (!term) return NPC_LOCATIONS;
    return NPC_LOCATIONS.filter((entry) => {
      return (
        normalize(entry.name).includes(term) ||
        normalize(entry.npcId).includes(term) ||
        normalize(entry.route).includes(term) ||
        normalize(entry.sceneId).includes(term)
      );
    });
  }, [query]);

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>NPCs no mapa</h2>
        <span className={styles.count}>
          {filtered.length} / {NPC_LOCATIONS.length}
        </span>
      </div>

      <input
        className={styles.search}
        type="text"
        placeholder="Buscar NPC por nome, id ou cena..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <div className={styles.list}>
        {filtered.map((entry, index) => (
          <div
            key={`${entry.route}-${entry.npcId}-${entry.gridX}-${entry.gridY}-${index}`}
            className={styles.row}
          >
            <div className={styles.nameBlock}>
              <span className={styles.name}>{entry.name}</span>
              <span className={styles.id}>{entry.npcId}</span>
            </div>
            <div className={styles.meta}>
              <span className={styles.route}>{entry.route}</span>
              <span className={styles.pos}>
                x:{entry.gridX} y:{entry.gridY}
              </span>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <p className={styles.empty}>Nenhum NPC encontrado para “{query}”.</p>
        )}
      </div>
    </section>
  );
}
