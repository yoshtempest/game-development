import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Lock, Search } from "lucide-react";

import { useEquipment } from "@/contexts/EquipmentContext";
import { useInventory } from "@/contexts/InventoryContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { NpcCardImage } from "@/components/Game/NpcCard";
import { ADMIN_PASSWORD, ADMIN_SESSION_KEY } from "@/data/admin";
import { PET_DROPS } from "@/data/characters/pets/petDrops";
import { EQUIPMENT_LIST, type EquipmentId } from "@/data/equipment";
import {
  RANK_COLORS,
  RANK_LABELS,
  SLOT_LABELS,
} from "@/data/equipment/definitions";
import { PETS } from "@/data/equipment/pets";
import { ITEMS } from "@/data/items";
import { getCardNpcType } from "@/data/npc";
import { loadGame, saveGame } from "@/services/save/saveService";
import { petFallbackImagePath } from "@/utils/character/petVisuals";
import { SLOT_ICONS } from "@/utils/equipment/equipmentMenu";
import { itemPath } from "@/utils/paths";
import styles from "./styles.module.css";

type Tab = "items" | "equipment" | "pets";

type AdminItem = {
  id: ItemId;
  name: string;
  description: string;
  image?: string;
  type: string;
};

type AdminEquipment = {
  id: EquipmentId;
  name: string;
  slot: EquipmentSlot;
  rank: EquipmentRank;
};

type AdminPet = {
  id: EquipmentId;
  name: string;
  rank: EquipmentRank;
  /** Pasta do sprite em `public/assets/npcs/pets/`. */
  npcType: string;
  image: string;
};

type Feedback = {
  kind: "success" | "error";
  text: string;
};

/** Rótulos curtos para o tipo cru do item (usado só como pista visual). */
const TYPE_LABELS: Record<string, string> = {
  none: "Diverso",
  chest: "Baú",
  key: "Chave",
  teleport: "Teleporte",
  map: "Mapa",
  consumable: "Consumível",
  food: "Comida",
  material: "Material",
  card: "Carta",
  equipable: "Equipável",
};

/**
 * Todos os itens de `ITEMS` já vêm com `id` resolvido e ordenados por nome.
 * A lista é montada uma vez no módulo: o catálogo é estático e não depende de
 * estado do jogador.
 */
const ALL_ITEMS: AdminItem[] = (Object.keys(ITEMS) as ItemId[])
  .map((id) => {
    const item = ITEMS[id];
    return {
      id,
      name: item.name,
      description: item.description,
      image: item.image,
      type: item.type,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

/**
 * Equipamentos moram em outro registro (`EQUIPMENT_LIST`, chave própria de
 * storage), por isso não aparecem em `ITEMS`. Pets também são equipamentos no
 * storage, mas ganharam aba própria — aqui ficam só arma/armadura/acessório/
 * bolsa para as duas listas não se repetirem.
 */
const ALL_EQUIPMENT: AdminEquipment[] = EQUIPMENT_LIST.filter(
  (entry) => entry.slot !== "pet",
)
  .map((entry) => ({
    id: entry.id,
    name: entry.name,
    slot: entry.slot,
    rank: entry.rank,
  }))
  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

/**
 * Pets são `PETS` (slot `pet`), mas o sprite não fica no id do equipamento:
 * `PET_DROPS` resolve o nome da pasta em `public/assets/npcs/pets/` e o
 * fallback remove o prefixo `pet_` para os que ainda não têm entrada de drop.
 */
const ALL_PETS: AdminPet[] = PETS.map((pet) => {
  const npcType = PET_DROPS[pet.id]?.npcType ?? pet.id.replace("pet_", "");
  return {
    id: pet.id,
    name: pet.name,
    rank: pet.rank,
    npcType,
    image: petFallbackImagePath(npcType),
  };
}).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

/** Rótulo do contador de resultados, singular e plural por aba. */
const RESULT_LABELS: Record<Tab, readonly [string, string]> = {
  items: ["item", "itens"],
  equipment: ["equipamento", "equipamentos"],
  pets: ["pet", "pets"],
};

/** Busca sem acento e sem caixa: "pocao" encontra "Poção". */
function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function readUnlocked(): boolean {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export default function Admin() {
  const navigate = useNavigate();
  const { items, addItem, hasSpaceFor, maxSlots } = useInventory();
  const { player } = usePlayer();
  const { addDrop, getQuantityTotal, getEquippedInfo } = useEquipment();

  const character = player.character;
  const equippedPetId = getEquippedInfo(character, "pet")?.id ?? null;

  const [unlocked, setUnlocked] = useState(readUnlocked);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Tab>("items");
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const ownedById = useMemo(() => {
    const owned = new Map<ItemId, number>();
    for (const item of items) {
      owned.set(item.id, (owned.get(item.id) ?? 0) + (item.qty ?? 1));
    }
    return owned;
  }, [items]);

  // O inventário tem chave própria (`jomasio_inventory`), mas o carregamento
  // do jogo restaura `game_save.inventory`. Enquanto o painel está aberto não
  // existe cena de explore salvando, então espelhamos a mochila viva no save
  // a cada mudança: recarregar a página direto em /admin não perde os itens.
  // A primeira execução é ignorada porque o efeito do `GameApp` (pai) ainda
  // vai trocar `items` pelo inventário do save; sem isso o painel poderia
  // gravar por cima do save com o valor inicial do storage.
  const mirroredOnceRef = useRef(false);
  useEffect(() => {
    if (!unlocked) return;
    if (!mirroredOnceRef.current) {
      mirroredOnceRef.current = true;
      return;
    }
    const save = loadGame();
    if (!save) return;
    saveGame({ ...save, inventory: items });
  }, [items, unlocked]);

  const filteredItems = useMemo(() => {
    const term = normalize(query.trim());
    if (!term) return ALL_ITEMS;
    return ALL_ITEMS.filter(
      (item) =>
        normalize(item.name).includes(term) ||
        normalize(item.id).includes(term),
    );
  }, [query]);

  const filteredEquipment = useMemo(() => {
    const term = normalize(query.trim());
    if (!term) return ALL_EQUIPMENT;
    return ALL_EQUIPMENT.filter(
      (equipment) =>
        normalize(equipment.name).includes(term) ||
        normalize(equipment.id).includes(term) ||
        normalize(SLOT_LABELS[equipment.slot]).includes(term),
    );
  }, [query]);

  const filteredPets = useMemo(() => {
    const term = normalize(query.trim());
    if (!term) return ALL_PETS;
    return ALL_PETS.filter(
      (pet) =>
        normalize(pet.name).includes(term) ||
        normalize(pet.id).includes(term) ||
        normalize(pet.npcType).includes(term) ||
        normalize(RANK_LABELS[pet.rank]).includes(term),
    );
  }, [query]);

  const resultCount =
    tab === "items"
      ? filteredItems.length
      : tab === "equipment"
        ? filteredEquipment.length
        : filteredPets.length;

  function handleUnlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password !== ADMIN_PASSWORD) {
      setError("Senha incorreta.");
      return;
    }

    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
    } catch {
      // Sem sessionStorage o painel ainda funciona nesta renderização; só
      // volta a pedir a senha ao recarregar.
    }
    setError(null);
    setUnlocked(true);
  }

  function handleLock() {
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // idem: bloquear a UI já basta.
    }
    setPassword("");
    setUnlocked(false);
  }

  function handleBack() {
    void navigate(loadGame()?.lastRoute ?? "/home");
  }

  function handleAdd(item: AdminItem) {
    // `addItem` devolve `added: false` também quando só empilha, então a
    // checagem de espaço (que considera item já existente) é a fonte certa
    // para distinguir "entrou" de "mochila cheia".
    if (!hasSpaceFor([{ id: item.id }])) {
      setFeedback({
        kind: "error",
        text: `Mochila cheia: não há espaço para ${item.name}.`,
      });
      return;
    }

    addItem({ id: item.id });
    const total = (ownedById.get(item.id) ?? 0) + 1;
    setFeedback({
      kind: "success",
      text: `${item.name} +1 (agora x${total}).`,
    });
  }

  function handleAddCollection(entry: { id: EquipmentId; name: string }) {
    // Equipamento/pet vai para a coleção do personagem (não para a mochila).
    // `addDrop` já cuida de somar na chave certa e tocar o som.
    addDrop(character, entry.id);
    const total = getQuantityTotal(character, entry.id) + 1;
    setFeedback({
      kind: "success",
      text: `${entry.name} +1 na coleção (agora x${total}).`,
    });
  }

  if (!unlocked) {
    return (
      <main className={styles.screen}>
        <form className={styles.gate} onSubmit={handleUnlock}>
          <span className={styles.gateIcon}>
            <Lock size="1em" aria-hidden="true" />
          </span>
          <h1 className={styles.gateTitle}>Painel administrativo</h1>
          <p className={styles.gateText}>
            Informe a senha para liberar o painel de testes.
          </p>

          <input
            className={styles.gateInput}
            type="password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setError(null);
            }}
            placeholder="Senha"
            aria-label="Senha do painel administrativo"
            autoFocus
          />

          {error && (
            <p className={styles.gateError} role="alert">
              {error}
            </p>
          )}

          <div className={styles.gateActions}>
            <button className={styles.primaryButton} type="submit">
              Entrar
            </button>
            <button
              className={styles.ghostButton}
              type="button"
              onClick={handleBack}
            >
              Voltar
            </button>
          </div>
        </form>
      </main>
    );
  }

  return (
    <main className={styles.screen}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Painel administrativo</h1>
          <p className={styles.subtitle}>
            Clique para adicionar 1 unidade à mochila ou à coleção do
            personagem.
          </p>
        </div>

        <div className={styles.headerActions}>
          <span className={styles.bagCount}>
            {items.length}/{maxSlots} slots
          </span>
          <button
            className={styles.ghostButton}
            type="button"
            onClick={handleLock}
          >
            <Lock size="1em" aria-hidden="true" />
            Bloquear
          </button>
          <button
            className={styles.primaryButton}
            type="button"
            onClick={handleBack}
          >
            <ArrowLeft size="1em" aria-hidden="true" />
            Voltar ao jogo
          </button>
        </div>
      </header>

      <div className={styles.toolbar}>
        <div className={styles.tabs} role="tablist" aria-label="Catálogo">
          <button
            className={`${styles.tab} ${tab === "items" ? styles.tabActive : ""}`}
            type="button"
            role="tab"
            aria-selected={tab === "items"}
            onClick={() => {
              setTab("items");
              setFeedback(null);
            }}
          >
            Itens
            <span className={styles.tabCount}>{ALL_ITEMS.length}</span>
          </button>
          <button
            className={`${styles.tab} ${tab === "equipment" ? styles.tabActive : ""}`}
            type="button"
            role="tab"
            aria-selected={tab === "equipment"}
            onClick={() => {
              setTab("equipment");
              setFeedback(null);
            }}
          >
            Equipamentos
            <span className={styles.tabCount}>{ALL_EQUIPMENT.length}</span>
          </button>
          <button
            className={`${styles.tab} ${tab === "pets" ? styles.tabActive : ""}`}
            type="button"
            role="tab"
            aria-selected={tab === "pets"}
            onClick={() => {
              setTab("pets");
              setFeedback(null);
            }}
          >
            Pets
            <span className={styles.tabCount}>{ALL_PETS.length}</span>
          </button>
        </div>

        <label className={styles.search}>
          <Search size="1em" aria-hidden="true" />
          <input
            className={styles.searchInput}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Pesquisar pelo nome..."
            aria-label="Pesquisar pelo nome"
            autoFocus
          />
        </label>
        <span className={styles.resultCount}>
          {resultCount}{" "}
          {RESULT_LABELS[tab][resultCount === 1 ? 0 : 1]}
        </span>
      </div>

      {feedback && (
        <p
          className={`${styles.feedback} ${
            feedback.kind === "success"
              ? styles.feedbackSuccess
              : styles.feedbackError
          }`}
          role="status"
        >
          {feedback.text}
        </p>
      )}

      {tab === "items" ? (
        <div className={styles.grid}>
          {filteredItems.map((item) => {
            const owned = ownedById.get(item.id) ?? 0;
            const cardNpcType = getCardNpcType(item.id);
            return (
              <button
                key={item.id}
                className={styles.item}
                type="button"
                onClick={() => handleAdd(item)}
                title={item.description}
                aria-label={`Pegar 1 ${item.name}`}
              >
                <span className={styles.itemTop}>
                  {cardNpcType ? (
                    <NpcCardImage
                      npcType={cardNpcType}
                      alt={item.name}
                      className={styles.itemImage}
                    />
                  ) : (
                    <img
                      className={styles.itemImage}
                      src={item.image ?? itemPath(`${item.id}.webp`)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  {owned > 0 && (
                    <span className={styles.owned}>x{owned}</span>
                  )}
                </span>

                <span className={styles.itemName}>{item.name}</span>

                <span className={styles.itemMeta}>
                  <span className={styles.itemType}>
                    {TYPE_LABELS[item.type] ?? item.type}
                  </span>
                  <span className={styles.itemId}>{item.id}</span>
                </span>

                <span className={styles.itemAction}>Pegar 1x</span>
              </button>
            );
          })}
        </div>
      ) : tab === "equipment" ? (
        <div className={styles.grid}>
          {filteredEquipment.map((equipment) => {
            const owned = getQuantityTotal(character, equipment.id);
            return (
              <button
                key={equipment.id}
                className={styles.item}
                type="button"
                onClick={() => handleAddCollection(equipment)}
                aria-label={`Pegar 1 ${equipment.name}`}
              >
                <span className={styles.itemTop}>
                  <img
                    className={styles.itemImage}
                    src={SLOT_ICONS[equipment.slot]}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                  {owned > 0 && (
                    <span className={styles.owned}>x{owned}</span>
                  )}
                </span>

                <span className={styles.itemName}>{equipment.name}</span>

                <span className={styles.itemMeta}>
                  <span
                    className={styles.itemType}
                    style={{ color: RANK_COLORS[equipment.rank] }}
                  >
                    {SLOT_LABELS[equipment.slot]} ·{" "}
                    {RANK_LABELS[equipment.rank]}
                  </span>
                  <span className={styles.itemId}>{equipment.id}</span>
                </span>

                <span className={styles.itemAction}>Pegar 1x</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className={styles.grid}>
          {filteredPets.map((pet) => {
            const owned =
              getQuantityTotal(character, pet.id) +
              (equippedPetId === pet.id ? 1 : 0);
            return (
              <button
                key={pet.id}
                className={styles.item}
                type="button"
                onClick={() => handleAddCollection(pet)}
                title={`${pet.name} · ${RANK_LABELS[pet.rank]}`}
                aria-label={`Pegar 1 ${pet.name}`}
              >
                <span className={styles.itemTop}>
                  <img
                    className={styles.itemImage}
                    src={pet.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                  {owned > 0 && (
                    <span className={styles.owned}>x{owned}</span>
                  )}
                </span>

                <span className={styles.itemName}>{pet.name}</span>

                <span className={styles.itemMeta}>
                  <span
                    className={styles.itemType}
                    style={{ color: RANK_COLORS[pet.rank] }}
                  >
                    Pet · {RANK_LABELS[pet.rank]}
                  </span>
                  <span className={styles.itemId}>{pet.id}</span>
                </span>

                <span className={styles.itemAction}>Pegar 1x</span>
              </button>
            );
          })}
        </div>
      )}

      {resultCount === 0 && (
        <p className={styles.empty}>Nenhum resultado para “{query}”.</p>
      )}
    </main>
  );
}
