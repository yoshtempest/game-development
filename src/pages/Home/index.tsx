import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useGameControls } from "@/contexts/GameControlsContext";
import styles from "./styles.module.css";
import undertale from "/assets/songs/background/UndertaleGameOver.m4a";
import { useBackgroundAudio } from "@/hooks/audio/useBackgroundAudio";
import { rootAssetPath } from "@/utils/paths";
import { loadGame } from "@/services/save/saveService";
import { isTouchDevice } from "@/utils/inputDevice";
import { HOME_CONTINUE_HINT } from "@/data/dialogues/controlsHints";
import { hasAnySave } from "@/services/save/slotManager";
import { useFlags } from "@/contexts/FlagContext";
import {
  CANTINA_ROUTES,
  JOMASIO_ENTRANCE_ROUTES,
} from "@/scenes/shared/routes";
import { ParticlesBackground } from "@/components/ParticlesBackground";
import { useImageWithFallback } from "@/hooks/scene/useImageWithFallback";
import {
  DEFAULT_HOME_BACKGROUND,
  getCurrentChapter,
  getHomeBackgroundForChapter,
} from "@/gameRules/home/background";
import Online from "@/components/Game/Battle/Overlay/Online";
import { Users } from "lucide-react";

function isJomasioEntranceRoute(route: string): boolean {
  return route.toLowerCase().startsWith("/jomasioentrance");
}

export default function Home() {
  const navigate = useNavigate();
  const { pushControls } = useGameControls();
  const { hasFlag } = useFlags();
  const [onlineOpen, setOnlineOpen] = useState(false);

  useBackgroundAudio(undertale);

  const background = useImageWithFallback(
    getHomeBackgroundForChapter(getCurrentChapter(hasFlag)),
    DEFAULT_HOME_BACKGROUND,
  );

  useEffect(() => {
    if (!hasAnySave()) {
      void navigate("/firstCutscene", { replace: true });
      return;
    }
  }, [navigate]);

  const handleConfirm = useCallback(() => {
    const save = loadGame();
    const startedChapterOne = hasFlag("chapterOne");
    const fallbackRoute = startedChapterOne
      ? CANTINA_ROUTES.ONE
      : JOMASIO_ENTRANCE_ROUTES.ONE;

    if (
      save?.lastRoute &&
      save.lastRoute !== "/home" &&
      save.lastRoute !== "/combatTutorial" &&
      !save.lastRoute.startsWith("/replay") &&
      !save.lastRoute.includes("battle") &&
      !(startedChapterOne && isJomasioEntranceRoute(save.lastRoute))
    ) {
      void navigate(save.lastRoute);
    } else {
      void navigate(fallbackRoute);
    }
  }, [navigate, hasFlag]);

  useEffect(() => {
    const remove = pushControls({
      onConfirm: handleConfirm,
    });

    return remove;
  }, [pushControls, handleConfirm]);

  return (
    <div
      className="Master"
      style={{ backgroundImage: `url(${background})` }}
    >
      <img
        loading="lazy"
        decoding="async"
        src={rootAssetPath("logo.webp")}
        alt="logo"
        className={styles.logo}
      />
      <p
        className={styles.continue}
        onClick={handleConfirm}
        role="button"
        tabIndex={0}
      >
        Faça o L para continuar
        <small className={styles.continueHint}>
          {HOME_CONTINUE_HINT[isTouchDevice() ? "touch" : "keyboard"]}
        </small>
      </p>
      <button
        className={styles.multiplayerButton}
        onClick={() => setOnlineOpen(true)}
      >
        <Users />Multiplayer
      </button>
      {onlineOpen && (
        <Online onClose={() => setOnlineOpen(false)} />
      )}
      <ParticlesBackground />
    </div>
  );
}
