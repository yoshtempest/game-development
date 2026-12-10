import { navbarIconPath } from "@/utils/paths";

export const BATTLE_NAVBAR_OPTIONS = [
  {
    icon: navbarIconPath("character.webp"),
    label: "Personagens",
    screen: "characters",
    confirmSfx: "chooseYourCharacter",
  },
  {
    icon: navbarIconPath("backpack.webp"),
    label: "Inventário",
    screen: "inventory",
  },
  {
    icon: navbarIconPath("configs.webp"),
    label: "Configurações",
    screen: "settings",
  },
] as const;
