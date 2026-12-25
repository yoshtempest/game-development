import {
  Clapperboard,
  Gauge,
  MousePointerClick,
  Rocket,
  Sparkles,
  Swords,
  Trophy,
} from "lucide-react";

import { usePlayer } from "@/contexts/PlayerContext";
import { useBattleInfo } from "@/contexts/Battle/BattleInfoContext";
import { ElementChart } from "@/components/Game/Navbar/shared/ElementChart";
import {
  performanceModeStore,
  type PerformanceMode,
} from "@/utils/battlePerformance";
import { performanceMeterStore } from "@/utils/performanceMeter";
import { reducedEffectsStore } from "@/utils/reducedEffects";
import { SettingRow } from "../SettingRow";
import { CardRedeem } from "./CardRedeem";
import styles from "./styles.module.css";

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
  isOnTab: boolean;
  /** Clique/toque numa opção: executa a mesma ação do confirmar. */
  onActivate: (index: number) => void;
};

/**
 * Aba Batalha. A ordem na tela (coluna da esquerda, da direita e rodapé) é a
 * dos índices de `confirmBattleTab`: ↓ percorre as linhas na ordem de leitura.
 */
export function BattleTab({
  showComboAction,
  showHighlight,
  showAbilityIntro,
  selectedIndex,
  isOnTab,
  onActivate,
}: Props) {
  const battleInfoCtx = useBattleInfo();
  const { player } = usePlayer();
  const performanceMode = performanceModeStore.useValue();
  const isReducedEffects = reducedEffectsStore.useValue();
  const isMeterOn = performanceMeterStore.useValue();

  const isInBattle = player.mode === "battle";
  const battleInfo = battleInfoCtx?.battleInfo;

  function getRowProps(index: number) {
    return {
      isSelected: !isOnTab && selectedIndex === index,
      onActivate: () => onActivate(index),
    };
  }

  function getToggleProps(index: number, isOn: boolean) {
    return {
      ...getRowProps(index),
      value: isOn ? "ON" : "OFF",
      isOff: !isOn,
    };
  }

  return (
    <div className={styles.battleContainer}>
      {!battleInfo && !isInBattle && (
        <div className={styles.columns}>
          <section className={styles.group}>
            <div className="navbarContainerRow sectionHeader">
              <Swords />
              <h2>Durante a luta</h2>
            </div>
            <SettingRow
              icon={MousePointerClick}
              label="Mostrar combo no botão L"
              {...getToggleProps(0, showComboAction)}
            />
            <SettingRow
              icon={Trophy}
              label="Destaque da batalha"
              {...getToggleProps(1, showHighlight)}
            />
            <SettingRow
              icon={Clapperboard}
              label="Intro de habilidade"
              {...getToggleProps(2, showAbilityIntro)}
            />
          </section>

          <section className={styles.group}>
            <div className="navbarContainerRow sectionHeader">
              <Gauge />
              <h2>Desempenho</h2>
            </div>
            <SettingRow
              icon={Rocket}
              label="Modo desempenho"
              value={PERFORMANCE_MODE_LABELS[performanceMode]}
              isOff={performanceMode === "off"}
              {...getRowProps(3)}
            />
            <SettingRow
              icon={Sparkles}
              label="Reduzir efeitos"
              {...getToggleProps(4, isReducedEffects)}
            />
            <SettingRow
              icon={Gauge}
              label="Medidor de desempenho"
              {...getToggleProps(5, isMeterOn)}
            />
          </section>

          <section className={styles.group}>
            <div className="navbarContainerRow sectionHeader">
              <Swords />
              <h2>Treino</h2>
            </div>
            <SettingRow
              icon={Swords}
              label="Entrar no Modo Treino"
              {...getRowProps(6)}
            />
          </section>

          <CardRedeem isSelected={!isOnTab && selectedIndex === 7} />
        </div>
      )}

      <ElementChart />
    </div>
  );
}
