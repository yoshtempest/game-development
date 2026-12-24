import styles from "./styles.module.css";
import { useConfigSelection } from "@/hooks/menu/config/useConfigSelection";
import { useAudio } from "@/hooks/audio/useAudio";
import { usePlayer } from "@/contexts/PlayerContext";
import { useSettings } from "@/hooks/settings/useSetting";
import { useCallback, useEffect, useRef } from "react";
import { useContentPacks } from "@/hooks/menu/config/useContentPacks";
import { VictorTutorial } from "@/components/Game/Navbar/ExploreNavbar/Config/VictorTutorial";
import { CONFIG_TABS, CONFIG_TAB_LABELS, TAB_ICONS } from "@/data/config/tabs";
import { BattleTab } from "./BattleTab";
import { AccessibilityTab } from "./AccessibilityTab";
import { ContentTab } from "./ContentTab";
import { DifficultySection } from "./Difficulty";
import { DialogueSpeedSection } from "./DialogueSpeed";
import { HelpSection } from "./Help";
import { VolumeSection } from "./Volume";
import { useTouchControlsLayout } from "@/contexts/TouchControlsLayoutContext";
import { useNavbar } from "@/contexts/Navbar/NavbarContext";

export function Config() {
  const { sfxVolume, bgmVolume, setSfxVolume, setBgmVolume } = useAudio();
  const { difficulty } = usePlayer();
  const { dialogueSpeed } = useSettings();
  const { startEditing } = useTouchControlsLayout();
  const { closeNavbar } = useNavbar();
  const contentConfirmRef = useRef<(index: number) => void>(() => undefined);
  const handleContentConfirm = useCallback(
    (index: number) => contentConfirmRef.current(index),
    [],
  );
  const registerRowConfirm = useCallback(
    (confirm: (index: number) => void) => {
      contentConfirmRef.current = confirm;
    },
    [],
  );
  const handleLayoutEdit = useCallback(() => {
    closeNavbar();
    // Dá tempo da navbar fechar antes de ativar a edição.
    window.setTimeout(() => startEditing(), 0);
  }, [closeNavbar, startEditing]);
  const {
    selectedIndex,
    selectedColumn,
    screen,
    showQuestIndicator,
    showComboAction,
    showHighlight,
    showAbilityIntro,
    sharedXp,
    language,
    activeTab,
    isOnTab,
    cycleDifficulty,
    cycleDialogueSpeed,
    selectTab,
    selectCell,
    activateCell,
  } = useConfigSelection(true, undefined, handleContentConfirm, handleLayoutEdit);
  const content = useContentPacks(activeTab === "conteudo");
  const handleHelpActivate = useCallback(
    (index: number) => {
      if (index === 6) {
        handleLayoutEdit();
        return;
      }
      activateCell(2, index);
    },
    [activateCell, handleLayoutEdit],
  );

  useEffect(() => {
    if (activeTab !== "conteudo") return;
    contentConfirmRef.current = content.confirmRow;
  }, [activeTab, content.confirmRow]);
  const configRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!configRef.current) return;
    const selectedEl = configRef.current.children[selectedColumn] as
      | HTMLElement
      | undefined;
    if (!selectedEl) return;
    configRef.current.scrollTo({
      top: selectedEl.offsetTop - configRef.current.offsetTop,
      behavior: "smooth",
    });
  }, [selectedColumn]);

  return (
    <div className="containerOfNavbar" ref={configRef}>
      <div className="tabs">
        {CONFIG_TABS.map((tab) => {
          const Icon = TAB_ICONS[tab];

          return (
            <button
              key={tab}
              type="button"
              className={`${"tab"} ${activeTab === tab ? "tabActive" : ""}
              ${isOnTab && activeTab === tab ? "tabSelected" : ""}`}
              onClick={() => selectTab(tab)}
            >
              <Icon size={19} strokeWidth={2.2} />

              <span>{CONFIG_TAB_LABELS[tab]}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "geral" && (
        <div className={styles.container}>
          <div>
            <DifficultySection
              selectedIndex={selectedIndex}
              selectedColumn={selectedColumn}
              activeDifficulty={difficulty}
              onPrev={() => cycleDifficulty(-1)}
              onNext={() => cycleDifficulty(1)}
              onSelect={() => selectCell(0, 0)}
            />

            <DialogueSpeedSection
              selectedIndex={selectedIndex}
              selectedColumn={selectedColumn}
              activeSpeed={dialogueSpeed}
              onPrev={() => cycleDialogueSpeed(-1)}
              onNext={() => cycleDialogueSpeed(1)}
              onSelect={() => selectCell(1, 0)}
            />
          </div>

          <HelpSection
            selectedColumn={selectedColumn}
            selectedIndex={selectedIndex}
            showQuestIndicator={showQuestIndicator}
            sharedXp={sharedXp}
            language={language}
            onActivate={handleHelpActivate}
          />

          <VolumeSection
            sfxVolume={sfxVolume}
            bgmVolume={bgmVolume}
            selectedColumn={selectedColumn}
            onSfxDown={() => setSfxVolume(Math.max(sfxVolume - 10, 0))}
            onSfxUp={() => setSfxVolume(Math.min(sfxVolume + 10, 100))}
            onBgmDown={() => setBgmVolume(Math.max(bgmVolume - 10, 0))}
            onBgmUp={() => setBgmVolume(Math.min(bgmVolume + 10, 100))}
            containerDirection="column"
          />
        </div>
      )}

      {activeTab === "batalha" && (
        <BattleTab
          showComboAction={showComboAction}
          showHighlight={showHighlight}
          showAbilityIntro={showAbilityIntro}
          selectedIndex={selectedIndex}
          isOnTab={isOnTab}
          onActivate={(index) => activateCell(0, index)}
        />
      )}

      {activeTab === "acessibilidade" && (
        <AccessibilityTab
          selectedIndex={selectedIndex}
          isOnTab={isOnTab}
          onSelect={(index) => selectCell(0, index)}
          registerConfirm={registerRowConfirm}
        />
      )}

      {activeTab === "conteudo" && (
        <ContentTab
          isSupported={content.isSupported}
          packs={content.packs}
          estimate={content.estimate}
          downloading={content.downloading}
          error={content.error}
          selectedIndex={selectedIndex}
          isOnTab={isOnTab}
          onConfirmRow={content.confirmRow}
        />
      )}

      {screen === "tutorial" && <VictorTutorial />}
    </div>
  );
}
