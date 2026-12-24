import styles from "./styles.module.css";
import { usePlayer } from "@/contexts/PlayerContext";
import { Link } from "react-router";
import { useBattleInfo } from "@/contexts/Battle/BattleInfoContext";
import { CardRedeem } from "./CardRedeem";
import { ElementChart } from "@/components/Game/Navbar/shared/ElementChart";
import {
  performanceModeStore,
  type PerformanceMode,
} from "@/utils/battlePerformance";
import { performanceMeterStore } from "@/utils/performanceMeter";
import { reducedEffectsStore } from "@/utils/reducedEffects";

const PERFORMANCE_MODE_LABELS: Record<PerformanceMode, string> = {
  auto: "AUTO",
  on: "ON",
  off: "OFF",
};

type Props = {
  showComboAction: boolean;
  showHighlight: boolean;
  showAbilityIntro: boolean;
  selectedIndex: number;
  /** Clique/toque numa opção: executa a mesma ação do confirmar. */
  onActivate?: (index: number) => void;
};

export function BattleTab({
  showComboAction,
  showHighlight,
  showAbilityIntro,
  selectedIndex,
  onActivate,
}: Props) {
  const battleInfoCtx = useBattleInfo();
  const { player } = usePlayer();
  const performanceMode = performanceModeStore.useValue();
  const isReducedEffects = reducedEffectsStore.useValue();
  const isMeterOn = performanceMeterStore.useValue();

  const isInBattle = player.mode === "battle";
  const battleInfo = battleInfoCtx?.battleInfo;

  return (
    <div className={styles.battleContainer}>
      {!battleInfo && !isInBattle && (
        <>
          <div className={styles.toggleContainer}>
            <div
              className={`${styles.toggleItem} ${selectedIndex === 0 ? styles.selected : ""}`}
              onClick={() => onActivate?.(0)}
            >
              {selectedIndex === 0 && <span className={styles.cursor}>▼</span>}
              <h2>Botão de combo: {showComboAction ? "ON" : "OFF"}</h2>
            </div>
            <div
              className={`${styles.toggleItem} ${selectedIndex === 1 ? styles.selected : ""}`}
              onClick={() => onActivate?.(1)}
            >
              {selectedIndex === 1 && <span className={styles.cursor}>▼</span>}
              <h2>Destaque da batalha: {showHighlight ? "ON" : "OFF"}</h2>
            </div>
            <div
              className={`${styles.toggleItem} ${selectedIndex === 2 ? styles.selected : ""}`}
              onClick={() => onActivate?.(2)}
            >
              {selectedIndex === 2 && <span className={styles.cursor}>▼</span>}
              <h2>Intro de habilidade: {showAbilityIntro ? "ON" : "OFF"}</h2>
            </div>
            <div
              className={`${styles.toggleItem} ${selectedIndex === 3 ? styles.selected : ""}`}
              onClick={() => onActivate?.(3)}
            >
              {selectedIndex === 3 && <span className={styles.cursor}>▼</span>}
              <h2>
                Modo desempenho: {PERFORMANCE_MODE_LABELS[performanceMode]}
              </h2>
            </div>
            <div
              className={`${styles.toggleItem} ${selectedIndex === 4 ? styles.selected : ""}`}
              onClick={() => onActivate?.(4)}
            >
              {selectedIndex === 4 && <span className={styles.cursor}>▼</span>}
              <h2>Reduzir efeitos: {isReducedEffects ? "ON" : "OFF"}</h2>
            </div>
            <div
              className={`${styles.toggleItem} ${selectedIndex === 5 ? styles.selected : ""}`}
              onClick={() => onActivate?.(5)}
            >
              {selectedIndex === 5 && <span className={styles.cursor}>▼</span>}
              <h2>Medidor de desempenho: {isMeterOn ? "ON" : "OFF"}</h2>
            </div>
            <div
              className={`${styles.toggleItem} ${selectedIndex === 6 ? styles.selected : ""}`}
            >
              {selectedIndex === 6 && <span className={styles.cursor}>▼</span>}
              <Link className={styles.trainingButton} to={"/training"}>
                Modo Treino
              </Link>
            </div>
          </div>
          <CardRedeem isSelected={selectedIndex === 7} />
        </>
      )}

      <ElementChart />
    </div>
  );
}
