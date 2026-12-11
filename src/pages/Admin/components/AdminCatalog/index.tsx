import { NpcCardImage } from "@/components/Game/NpcCard";
import type { EquipmentId } from "@/data/equipment";
import {
  RANK_COLORS,
  RANK_LABELS,
  SLOT_LABELS,
} from "@/data/equipment/definitions";
import { getCardNpcType } from "@/data/npc";
import { SLOT_ICONS } from "@/utils/equipment/equipmentMenu";
import { itemPath } from "@/utils/paths";

import {
  TYPE_LABELS,
  type AdminEquipment,
  type AdminItem,
  type AdminPet,
  type Tab,
} from "../../catalog";
import { AdminCard } from "../AdminCard";
import styles from "./styles.module.css";

type Props = {
  tab: Tab;
  items: AdminItem[];
  equipment: AdminEquipment[];
  pets: AdminPet[];
  ownedItems: ReadonlyMap<ItemId, number>;
  getCollectionQuantity: (id: EquipmentId) => number;
  equippedPetId: EquipmentId | null;
  onAddItem: (item: AdminItem) => void;
  onAddCollection: (entry: { id: EquipmentId; name: string }) => void;
};

/**
 * Grade do catálogo da aba ativa. Cada aba tem sua fonte de arte (sprite do
 * item, ícone do slot ou sprite do pet), mas todas desembocam no mesmo
 * `AdminCard`; a contagem de possuídos muda de origem porque item vive na
 * mochila e equipamento/pet vivem na coleção.
 */
export function AdminCatalog({
  tab,
  items,
  equipment,
  pets,
  ownedItems,
  getCollectionQuantity,
  equippedPetId,
  onAddItem,
  onAddCollection,
}: Props) {
  function renderItems() {
    return (
      <div className={styles.grid}>
        {items.map((item) => {
          const cardNpcType = getCardNpcType(item.id);
          return (
            <AdminCard
              key={item.id}
              id={item.id}
              name={item.name}
              owned={ownedItems.get(item.id) ?? 0}
              typeLabel={TYPE_LABELS[item.type] ?? item.type}
              ariaLabel={`Pegar 1 ${item.name}`}
              title={item.description}
              onAdd={() => onAddItem(item)}
              renderImage={(className) =>
                cardNpcType ? (
                  <NpcCardImage
                    npcType={cardNpcType}
                    alt={item.name}
                    className={className}
                  />
                ) : (
                  <img
                    className={className}
                    src={item.image ?? itemPath(`${item.id}.webp`)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                )
              }
            />
          );
        })}
      </div>
    );
  }

  function renderEquipment() {
    return (
      <div className={styles.grid}>
        {equipment.map((entry) => (
          <AdminCard
            key={entry.id}
            id={entry.id}
            name={entry.name}
            owned={getCollectionQuantity(entry.id)}
            typeLabel={`${SLOT_LABELS[entry.slot]} · ${RANK_LABELS[entry.rank]}`}
            typeColor={RANK_COLORS[entry.rank]}
            ariaLabel={`Pegar 1 ${entry.name}`}
            onAdd={() => onAddCollection(entry)}
            renderImage={(className) => (
              <img
                className={className}
                src={SLOT_ICONS[entry.slot]}
                alt=""
                loading="lazy"
                decoding="async"
              />
            )}
          />
        ))}
      </div>
    );
  }

  function renderPets() {
    return (
      <div className={styles.grid}>
        {pets.map((pet) => (
          <AdminCard
            key={pet.id}
            id={pet.id}
            name={pet.name}
            // O pet equipado sai da coleção; somar 1 mantém o card coerente
            // com o menu de Pets, que conta a estrela equipada.
            owned={
              getCollectionQuantity(pet.id) +
              (equippedPetId === pet.id ? 1 : 0)
            }
            typeLabel={`Pet · ${RANK_LABELS[pet.rank]}`}
            typeColor={RANK_COLORS[pet.rank]}
            ariaLabel={`Pegar 1 ${pet.name}`}
            title={`${pet.name} · ${RANK_LABELS[pet.rank]}`}
            onAdd={() => onAddCollection(pet)}
            renderImage={(className) => (
              <img
                className={className}
                src={pet.image}
                alt=""
                loading="lazy"
                decoding="async"
              />
            )}
          />
        ))}
      </div>
    );
  }

  if (tab === "items") return renderItems();
  if (tab === "equipment") return renderEquipment();
  return renderPets();
}
