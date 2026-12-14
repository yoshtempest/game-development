import shared from "@/components/Game/Navbar/ExploreNavbar/Config/styles.module.css";
import styles from "./styles.module.css";
import InstallButton from "@/components/PWA";
import { UpdateButton } from "@/components/Game/Navbar/ExploreNavbar/Config/UpdateButton";
import type { GameLanguage } from "@/data/settings/language";
import { LANGUAGE_LABEL } from "@/data/settings/language";
import { LifeBuoy, Star, Signpost, Play, Languages, Move } from "lucide-react";

type Props = {
  selectedColumn: number;
  selectedIndex: number;
  showQuestIndicator: boolean;
  sharedXp: boolean;
  language: GameLanguage;
  /** Clique/toque numa linha: executa a mesma ação do confirmar. */
  onActivate?: (index: number) => void;
};

export function HelpSection({
  selectedColumn,
  selectedIndex,
  showQuestIndicator,
  sharedXp,
  language,
  onActivate,
}: Props) {
  return (
    <div className={shared.flexColumn}>
      <div className="navbarContainerRow sectionHeader">
        <LifeBuoy />
        <h2>Ajuda</h2>
      </div>
      <div
        className={`${styles.tutorialButton} ${
          selectedColumn === 2 && selectedIndex === 0 ? shared.selected : ""
        }`}
        onClick={() => onActivate?.(0)}
      >
        {selectedColumn === 2 && selectedIndex === 0 && (
          <span className={shared.cursor}>▼</span>
        )}
        <div className="navbarContainerRow">
          <Signpost />
          <h2>Indicador de Missões: {showQuestIndicator ? "ON" : "OFF"}</h2>
        </div>
      </div>
      <div
        className={`${styles.tutorialButton} ${
          selectedColumn === 2 && selectedIndex === 1 ? shared.selected : ""
        }`}
        onClick={() => onActivate?.(1)}
      >
        {selectedColumn === 2 && selectedIndex === 1 && (
          <span className={shared.cursor}>▼</span>
        )}

        <div className="navbarContainerRow">
          <Star />
          <h2>Xp Compartilhado: {sharedXp ? "ON" : "OFF"}</h2>
        </div>
      </div>
      <div
        className={`${styles.tutorialButton} ${
          selectedColumn === 2 && selectedIndex === 2 ? shared.selected : ""
        }`}
        onClick={() => onActivate?.(2)}
      >
        {selectedColumn === 2 && selectedIndex === 2 && (
          <span className={shared.cursor}>▼</span>
        )}

        <div className="navbarContainerRow">
          <Play />
          <h2>Ver Tutorial</h2>
        </div>
      </div>
      <div
        className={`${styles.tutorialButton} ${
          selectedColumn === 2 && selectedIndex === 3 ? shared.selected : ""
        }`}
      >
        {selectedColumn === 2 && selectedIndex === 3 && (
          <span className={shared.cursor}>▼</span>
        )}

        <UpdateButton />
      </div>
      <div
        className={`${styles.tutorialButton} ${
          selectedColumn === 2 && selectedIndex === 4 ? shared.selected : ""
        }`}
        onClick={() => onActivate?.(4)}
      >
        {selectedColumn === 2 && selectedIndex === 4 && (
          <span className={shared.cursor}>▼</span>
        )}

        <InstallButton />
      </div>
      <div
        className={`${styles.tutorialButton} ${
          selectedColumn === 2 && selectedIndex === 5 ? shared.selected : ""
        }`}
        onClick={() => onActivate?.(5)}
      >
        {selectedColumn === 2 && selectedIndex === 5 && (
          <span className={shared.cursor}>▼</span>
        )}

        <div className="navbarContainerRow">
          <Languages />
          <h2>Idioma: {LANGUAGE_LABEL[language]}</h2>
        </div>
      </div>
      <div
        className={`${styles.tutorialButton} ${
          selectedColumn === 2 && selectedIndex === 6 ? shared.selected : ""
        }`}
        onClick={() => onActivate?.(6)}
      >
        {selectedColumn === 2 && selectedIndex === 6 && (
          <span className={shared.cursor}>▼</span>
        )}

        <div className="navbarContainerRow">
          <Move />
          <h2>Posicionar botões na tela</h2>
        </div>
      </div>
      <p className={shared.languageHint}>
        {language === "en"
          ? 'Use "Traduzir esta página" (Translate this page) no menu do navegador.'
          : "Em English, a tradução é feita pelo próprio navegador."}
      </p>
    </div>
  );
}
