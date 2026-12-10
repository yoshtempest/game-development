/**
 * Filtros da aba Inventário. A barra mostra só o ícone — o espaço horizontal é
 * dos itens — e `label` sobrevive como título/aria-label para acessibilidade.
 *
 * `classLabel` dá o nome no singular usado na info do item selecionado quando
 * ele não pertence a nenhuma profissão. As profissões viraram um único filtro:
 * são poucos itens e nove botões só comprimiam o grid.
 */
export type InventoryFilter = {
  type: string;
  label: string;
  src: string;
  iconKind?: "item" | "navbar";
  classLabel?: string;
  separator?: boolean;
};

export const FILTER_LABELS: InventoryFilter[] = [
  { type: "all", label: "Todos", src: "all.webp" },
  { type: "chest", label: "Baús", src: "chests.webp", classLabel: "baú" },
  { type: "key", label: "Chaves", src: "keys.webp", classLabel: "chave" },
  {
    type: "consumable",
    label: "Poções",
    src: "potions.webp",
    classLabel: "poção",
  },
  { type: "food", label: "Comidas", src: "foods.webp", classLabel: "comida" },
  {
    type: "material",
    label: "Materiais",
    src: "materials.webp",
    classLabel: "material",
  },
  { type: "none", label: "Outros", src: "others.webp", classLabel: "outro" },
  {
    type: "teleport",
    label: "Teletransportes",
    src: "teleports.webp",
    classLabel: "teletransporte",
  },
  { type: "card", label: "Cartas", src: "cards.webp", classLabel: "carta" },
  { type: "map", label: "Mapas", src: "maps.webp", classLabel: "mapa" },
  {
    type: "profession",
    label: "Profissões",
    src: "professions.webp",
    iconKind: "navbar",
    separator: true,
  },
];
