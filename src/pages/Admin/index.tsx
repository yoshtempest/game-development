import { AdminCatalog } from "./components/AdminCatalog";
import { AdminFeedback } from "./components/AdminFeedback";
import { AdminGate } from "./components/AdminGate";
import { AdminHeader } from "./components/AdminHeader";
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
