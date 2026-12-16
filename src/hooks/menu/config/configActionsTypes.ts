import type { RefObject } from "react";
import type { ConfigTab } from "@/data/config/tabs";
import type { GameLanguage } from "@/data/settings/language";

export interface UseConfigActionsParams {
  showQuestIndicator: boolean;
  sharedXp: boolean;
  showComboAction: boolean;
  showHighlight: boolean;
  showAbilityIntro: boolean;
  language: GameLanguage;

  screenRef: RefObject<"menu" | "tutorial">;
  isOnTabRef: RefObject<boolean>;
  activeTabRef: RefObject<ConfigTab>;
  selectedColumnRef: RefObject<number>;
  selectedIndexRef: RefObject<number>;
  modeRef: RefObject<string>;
  playSelectRef: RefObject<() => void>;
  playCloseRef: RefObject<() => void>;
  setShowQuestIndicatorRef: RefObject<(v: boolean) => void>;
  setSharedXpRef: RefObject<(v: boolean) => void>;
  checkForUpdateRef: RefObject<() => void>;
  isInstalledRef: RefObject<boolean>;
  methodRef: RefObject<string>;
  installRef: RefObject<() => Promise<boolean>>;
  setShowInstalledMessageRef: RefObject<(v: boolean) => void>;
  setShowInstructionsRef: RefObject<(v: boolean) => void>;
  setShowComboActionRef: RefObject<(v: boolean) => void>;
  setShowHighlightRef: RefObject<(v: boolean) => void>;
  setShowAbilityIntroRef: RefObject<(v: boolean) => void>;
  setLanguageRef: RefObject<(v: GameLanguage) => void>;
  navigateRef: RefObject<(path: string) => void>;
  onConfirmRef: RefObject<(() => void) | undefined>;
  onContentConfirmRef: RefObject<((index: number) => void) | undefined>;
  onLayoutEditRef: RefObject<(() => void) | undefined>;
  setScreen: (s: "menu" | "tutorial") => void;
}
