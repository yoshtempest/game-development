import type { CharacterId } from "@/data/characters/list";

import { AdminCatalog } from "./components/AdminCatalog";
import { AdminFeedback } from "./components/AdminFeedback";
import { AdminGate } from "./components/AdminGate";
import { AdminHeader } from "./components/AdminHeader";
import { AdminNpcLocations } from "./components/AdminNpcLocations";
import { AdminQuests } from "./components/AdminQuests";
import { AdminToolbar } from "./components/AdminToolbar";
import { useAdminPanel } from "./useAdminPanel";
import styles from "./styles.module.css";

/**
 * Painel de testes: a página só compõe as peças (portão, cabeçalho, toolbar,
 * feedback e catálogo). Estado e regras vivem em `useAdminPanel`; catálogos
 * estáticos em `catalog.ts`.
 */
export default function Admin() {
  const panel = useAdminPanel();

  return (
    <main className={styles.screen}>
      {!panel.unlocked ? (
        <AdminGate onUnlock={panel.unlock} onBack={panel.back} />
      ) : (
        <>
          <AdminHeader
            bagCount={panel.bagCount}
            maxSlots={panel.maxSlots}
            onLock={panel.lock}
            onBack={panel.back}
          />

          <div className={styles.xpRow}>
            <span className={styles.xpLabel}>Dar XP:</span>
            <select
              className={styles.xpSelect}
              value={panel.xpCharacter}
              onChange={(e) =>
                panel.setXpCharacter(e.target.value as CharacterId)
              }
            >
              {panel.characters.map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>
            <input
              className={styles.xpInput}
              type="number"
              min={1}
              placeholder="Quantidade de XP"
              value={panel.xpAmount}
              onChange={(e) => panel.setXpAmount(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") panel.grantXpToCharacter();
              }}
            />
          </div>

          <AdminToolbar
            tab={panel.tab}
            counts={panel.counts}
            query={panel.query}
            onQueryChange={panel.setQuery}
            onTabChange={panel.changeTab}
            resultCount={panel.resultCount}
            resultLabel={panel.resultLabel}
          />

          <AdminFeedback feedback={panel.feedback} />

          {panel.tab === "npcs" ? (
            <AdminNpcLocations entries={panel.filteredNpcLocations} />
          ) : panel.tab === "quests" ? (
            <AdminQuests
              quests={panel.filteredQuests}
              kind={panel.questKind}
              kindOptions={panel.questKindOptions}
              onKindChange={panel.setQuestKind}
            />
          ) : (
            <AdminCatalog
              tab={panel.tab}
              items={panel.filteredItems}
              equipment={panel.filteredEquipment}
              pets={panel.filteredPets}
              ownedItems={panel.ownedItems}
              getCollectionQuantity={panel.getCollectionQuantity}
              equippedPetId={panel.equippedPetId}
              onAddItem={panel.addItemToBag}
              onAddCollection={panel.addToCollection}
            />
          )}

          {panel.resultCount === 0 && (
            <p className={styles.empty}>
              Nenhum resultado para “{panel.query}”.
            </p>
          )}
        </>
      )}
    </main>
  );
}
