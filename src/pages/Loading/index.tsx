import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router";
import { rootAssetPath } from "@/utils/paths";
import { hasSave } from "@/services/save/saveService";
import styles from "./styles.module.css";
import { useNavbar } from "@/contexts/Navbar/NavbarContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useBackgroundAudio } from "@/hooks/audio/useBackgroundAudio";
import { useUpdate } from "@/contexts/Navbar/UpdateContext";
import { TWO_THOUSAND_MS } from "@/data/ms";
import loading from "/assets/songs/transitions/loading.mp3";

const MIN_LOADING_MS = TWO_THOUSAND_MS;

export default function Loading() {
  const navigate = useNavigate();
  const { closeNavbar } = useNavbar();
  const closeNavbarRef = useLatestRef(closeNavbar);

  const { status, checkForUpdate } = useUpdate();

  useBackgroundAudio(loading, 1);

  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"loading" | "done">("loading");
  const navigated = useRef(false);

  useEffect(() => {
    const switchTarget = sessionStorage.getItem("saveSwitchTarget");
    if (switchTarget) {
      sessionStorage.removeItem("saveSwitchTarget");
      void navigate(switchTarget, { replace: true });
      return;
    }

    const start = Date.now();
    closeNavbarRef.current();

    checkForUpdate();

    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(95, (elapsed / MIN_LOADING_MS) * 100);
      setProgress(pct);
    }, 50);

    let innerTimer: ReturnType<typeof setTimeout> | null = null;

    const timer = setTimeout(() => {
      clearInterval(interval);
      navigated.current = true;
      setProgress(100);
      setPhase("done");
      innerTimer = setTimeout(() => {
        const switchTarget = sessionStorage.getItem("saveSwitchTarget");
        if (switchTarget) {
          sessionStorage.removeItem("saveSwitchTarget");
          void navigate(switchTarget, { replace: true });
        } else {
          const replayTarget = sessionStorage.getItem("replayTarget");
          if (replayTarget) {
            sessionStorage.removeItem("replayTarget");
            void navigate(`/replay/${replayTarget}`, { replace: true });
          } else {
            const target = hasSave() ? "/home" : "/firstCutscene";
            void navigate(target, { replace: true });
          }
        }
      }, 600);
    }, MIN_LOADING_MS);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
      if (innerTimer) clearTimeout(innerTimer);
    };
  }, [navigate, checkForUpdate, closeNavbarRef]);

  const statusLabel =
    status === "checking" ? "Verificando atualização..." : null;

  return (
    <div
      className={styles.screen}
      style={{ backgroundImage: `url(${rootAssetPath("loading.webp")})` }}
    >
      <div className={styles.barTrack}>
        <div
          className={`${styles.barFill} ${phase === "done" ? styles.barDone : ""}`}
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className={styles.label}>Carregando...</p>
      {statusLabel && <p className={styles.updateStatus}>{statusLabel}</p>}
    </div>
  );
}
