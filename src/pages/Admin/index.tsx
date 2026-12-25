import { AdminCatalog } from "./components/AdminCatalog";
import { AdminCharacters } from "./components/AdminCharacters";
import { AdminFeedback } from "./components/AdminFeedback";
import { AdminGate } from "./components/AdminGate";
import { AdminHeader } from "./components/AdminHeader";
import { AdminNpcLocations } from "./components/AdminNpcLocations";
import { AdminQuests } from "./components/AdminQuests";
import { AdminToolbar } from "./components/AdminToolbar";
import { AdminYvelWeapons } from "./components/AdminYvelWeapons";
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

          {panel.tab === "npcs" ? (
            <AdminNpcLocations entries={panel.filteredNpcLocations} />
          ) : panel.tab === "yvelWeapons" ? (
            <AdminYvelWeapons />
          ) : panel.tab === "quests" ? (
            <AdminQuests
              quests={panel.filteredQuests}
              kind={panel.questKind}
              kindOptions={panel.questKindOptions}
              onKindChange={panel.setQuestKind}
            />
          ) : panel.tab === "characters" ? (
            <AdminCharacters
              characters={panel.filteredCharacters}
              selectedCharacter={panel.adminSelectedCharacter}
              onSelectCharacter={panel.setAdminSelectedCharacter}
              onUnlock={panel.unlockSelectedCharacter}
              onPreviewCard={panel.previewUnlockCard}
              xpAmount={panel.adminXpAmount}
              onXpAmountChange={panel.setAdminXpAmount}
              onGrantXp={panel.grantXpToSelectedCharacter}
              itemId={panel.adminItemId}
              onItemIdChange={panel.setAdminItemId}
              onGiveItem={panel.giveItemToSelectedPlayer}
              questId={panel.adminQuestId}
              onQuestIdChange={panel.setAdminQuestId}
              onGiveQuest={panel.giveQuestToSelectedPlayer}
              items={panel.allItems}
              quests={panel.allQuests}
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
