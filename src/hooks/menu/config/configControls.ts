import type { RefObject } from "react";

import type { ConfigTab } from "@/data/config/tabs";
import { CONFIG_TABS, CONFIG_TAB_COUNT } from "@/data/config/tabs";
import type { GameControlLayer } from "@/utils/types/player/controls";

import {
  ACCESSIBILITY_COUNT,
  COLUMN_COUNT,
  BATTLE_COUNT,
  CONTENT_COUNT,
  getColumnMaxIndex,
} from "./configConstants";

/**
 * Linhas da aba em lista (batalha/conteúdo), ou `null` na aba "geral", que é
 * uma grade de colunas. As duas abas em lista compartilham a mesma navegação:
 * ↑/↓ percorrem as linhas, ← volta para as abas.
 */
export function getListRowCount(tab: ConfigTab): number | null {
  if (tab === "batalha") return BATTLE_COUNT;
  if (tab === "acessibilidade") return ACCESSIBILITY_COUNT;
  if (tab === "conteudo") return CONTENT_COUNT;
  return null;
}

type Params = {
  sfxVolume: number;
  bgmVolume: number;
  screenRef: RefObject<"menu" | "tutorial">;
  isOnTabRef: RefObject<boolean>;
  activeTabRef: RefObject<ConfigTab>;
  selectedColumnRef: RefObject<number>;
  selectedIndexRef: RefObject<number>;
  playMoveRef: RefObject<() => void>;
  setActiveTab: React.Dispatch<React.SetStateAction<ConfigTab>>;
  setIsOnTab: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedColumn: React.Dispatch<React.SetStateAction<number>>;
  setSelectedIndex: React.Dispatch<React.SetStateAction<number>>;
  setSfxVolumeRef: RefObject<(v: number) => void>;
  setBgmVolumeRef: RefObject<(v: number) => void>;
  cycleDifficulty: (dir: 1 | -1) => void;
  cycleDialogueSpeed: (dir: 1 | -1) => void;
  handleConfirm: () => boolean;
  handleCancel: () => boolean;
};

/**
 * Monta a camada de controles do menu de configuração (teclado + touch).
 * Mantida como função pura para o `useEffect` do hook só reinstalar a camada
 * quando alguma das dependências realmente mudar.
 */
export function createConfigControls({
  sfxVolume,
  bgmVolume,
  screenRef,
  isOnTabRef,
  activeTabRef,
  selectedColumnRef,
  selectedIndexRef,
  playMoveRef,
  setActiveTab,
  setIsOnTab,
  setSelectedColumn,
  setSelectedIndex,
  setSfxVolumeRef,
  setBgmVolumeRef,
  cycleDifficulty,
  cycleDialogueSpeed,
  handleConfirm,
  handleCancel,
}: Params): GameControlLayer {
  return {
    onRight: () => {
      if (screenRef.current !== "menu") return;
      playMoveRef.current();

      if (isOnTabRef.current) {
        setActiveTab((prev) => {
          const currentIdx = CONFIG_TABS.indexOf(prev);
          return CONFIG_TABS[(currentIdx + 1) % CONFIG_TAB_COUNT]!;
        });
        return;
      }

      if (getListRowCount(activeTabRef.current) !== null) return;

      setSelectedColumn((prev) => (prev + 1) % COLUMN_COUNT);
      setSelectedIndex(0);
    },

    onLeft: () => {
      if (screenRef.current !== "menu") return;
      playMoveRef.current();

      if (isOnTabRef.current) {
        setActiveTab((prev) => {
          const currentIdx = CONFIG_TABS.indexOf(prev);
          return CONFIG_TABS[
            (currentIdx - 1 + CONFIG_TAB_COUNT) % CONFIG_TAB_COUNT
          ]!;
        });
        return;
      }

      if (getListRowCount(activeTabRef.current) !== null) {
        setIsOnTab(true);
        return;
      }

      if (selectedColumnRef.current === 0) {
        setIsOnTab(true);
        return;
      }

      setSelectedColumn((prev) => prev - 1);
      setSelectedIndex(0);
    },

    onDown: () => {
      if (screenRef.current !== "menu") return;
      playMoveRef.current();

      if (isOnTabRef.current) {
        setIsOnTab(false);
        setSelectedColumn(0);
        setSelectedIndex(0);
        return;
      }

      const col = selectedColumnRef.current;

      const listRows = getListRowCount(activeTabRef.current);
      if (listRows !== null) {
        setSelectedIndex((prev) => (prev + 1) % listRows);
        return;
      }

      // Coluna 0 (tab geral) = card único de dificuldade: setas ciclam.
      if (col === 0) {
        cycleDifficulty(1);
        return;
      }

      // Coluna 1 (tab geral) = card único de velocidade de diálogo: setas ciclam.
      if (col === 1) {
        cycleDialogueSpeed(1);
        return;
      }

      if (col === 3) {
        setSfxVolumeRef.current(Math.min(sfxVolume + 10, 100));
        return;
      }

      if (col === 4) {
        setBgmVolumeRef.current(Math.min(bgmVolume + 10, 100));
        return;
      }

      const maxIndex = getColumnMaxIndex(col);
      setSelectedIndex((prev) => (prev + 1) % maxIndex);
    },

    onUp: () => {
      if (screenRef.current !== "menu") return;
      playMoveRef.current();

      if (isOnTabRef.current) return;

      if (getListRowCount(activeTabRef.current) !== null) {
        if (selectedIndexRef.current === 0) {
          setIsOnTab(true);
          return;
        }
        setSelectedIndex((prev) => prev - 1);
        return;
      }

      const col = selectedColumnRef.current;

      // Coluna 0 (tab geral) = card único de dificuldade: setas ciclam.
      if (col === 0) {
        cycleDifficulty(-1);
        return;
      }

      // Coluna 1 (tab geral) = card único de velocidade de diálogo: setas ciclam.
      if (col === 1) {
        cycleDialogueSpeed(-1);
        return;
      }

      if (col === 3) {
        setSfxVolumeRef.current(Math.max(sfxVolume - 10, 0));
        return;
      }

      if (col === 4) {
        setBgmVolumeRef.current(Math.max(bgmVolume - 10, 0));
        return;
      }

      if (selectedIndexRef.current === 0) {
        setIsOnTab(true);
        return;
      }

      setSelectedIndex((prev) => prev - 1);
    },

    onConfirm: handleConfirm,

    onCancel: handleCancel,

    blockGlobalOpen: true,
  };
}
