import { coinPath, equipmentIconPath, navbarIconPath } from "@/utils/paths";

export const NAVBAR_OPTIONS = [
  { icon: navbarIconPath("player.webp"), label: "Jogador", screen: "player" },
  {
    icon: navbarIconPath("character.webp"),
    label: "Personagem",
    screen: "character",
    confirmSfx: "chooseYourCharacter",
  },
  {
    icon: navbarIconPath("backpack.webp"),
    label: "Mochila",
    screen: "inventory",
  },
  { icon: navbarIconPath("quests.webp"), label: "Missões", screen: "missions" },
  {
    icon: navbarIconPath("deliciaDex.webp"),
    label: "DelíciaDex",
    screen: "bestiary",
  },
  {
    icon: navbarIconPath("professions.webp"),
    label: "Profissões",
    screen: "professions",
  },
  { icon: navbarIconPath("titles.webp"), label: "Títulos", screen: "titles" },
  {
    icon: equipmentIconPath("pets.webp"),
    label: "Pets",
    screen: "pets",
  },
  {
    icon: coinPath("kwanzas.webp"),
    label: "Mercantil",
    screen: "mercantile",
  },
  { icon: navbarIconPath("equipments.webp"), label: "Multiplayer", screen: "multiplayer" },
  { icon: navbarIconPath("saves.webp"), label: "Saves", screen: "saves" },
  {
    icon: navbarIconPath("configs.webp"),
    label: "Configurações",
    screen: "config",
  },
] as const;

export type MenuScreen =
  | (typeof NAVBAR_OPTIONS)[number]["screen"]
  | "equipment";
