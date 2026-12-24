import { Accessibility, Package, Settings, Swords } from "lucide-react";

export type ConfigTab = "geral" | "batalha" | "acessibilidade" | "conteudo";

export const CONFIG_TABS: ConfigTab[] = [
  "geral",
  "batalha",
  "acessibilidade",
  "conteudo",
];
export const CONFIG_TAB_COUNT = CONFIG_TABS.length;

export const CONFIG_TAB_LABELS: Record<ConfigTab, string> = {
  geral: "Geral",
  batalha: "Batalha",
  acessibilidade: "Acessibilidade",
  conteudo: "Conteúdo",
};

export const TAB_ICONS = {
  geral: Settings,
  batalha: Swords,
  acessibilidade: Accessibility,
  conteudo: Package,
};
