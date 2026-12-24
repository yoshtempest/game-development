import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useHomeMenu } from "@/hooks/menu/useHomeMenu";
import { Credits } from "@/components/Game/Home/Credits";
import { HomeMenu } from "@/components/Game/Home/Menu";
import { useKeyHints } from "@/utils/keyBindings";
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

function isJomasioEntranceRoute(route: string): boolean {
  return route.toLowerCase().startsWith("/jomasioentrance");
}

export default function Home() {
  const navigate = useNavigate();
  const { loose } = useKeyHints();
  const { hasFlag } = useFlags();
  const [onlineOpen, setOnlineOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);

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

  const { options, selectedIndex, setSelectedIndex } = useHomeMenu({
    onContinue: handleConfirm,
    onMultiplayer: () => setOnlineOpen(true),
    onCredits: () => setCreditsOpen(true),
  });
  const closeCredits = useCallback(() => setCreditsOpen(false), []);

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
      <HomeMenu
        options={options}
        selectedIndex={selectedIndex}
        onHover={setSelectedIndex}
      />
      <small className={styles.continueHint}>
        Faça o L para continuar:{" "}
        {isTouchDevice()
          ? HOME_CONTINUE_HINT.touch
          : loose(HOME_CONTINUE_HINT.keyboard)}
      </small>
      {creditsOpen && <Credits onClose={closeCredits} />}
      {onlineOpen && (
        <Online onClose={() => setOnlineOpen(false)} />
      )}
      <ParticlesBackground />
    </div>
  );
}
