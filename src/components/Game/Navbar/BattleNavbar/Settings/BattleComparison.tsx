import Talking from "@/components/Game/Interactions/Talking";
import { ComboList } from "@/components/Game/Navbar/ExploreNavbar/Status/ComboList";
import { ElementChart } from "@/components/Game/Navbar/shared/ElementChart";
import { getNpcDisplayName } from "@/data/npc";
import { npcPath, playerPath } from "@/utils/paths";
import type { useCutscene } from "@/hooks/interaction/cutscene/useCutscene";
import type { getCharacterStatus } from "@/data/player/stats";

import { BattleCard } from "./BattleCard";
import type { SettingsBattleInfo } from "./settingsStats";
import styles from "./styles.module.css";

type Props = {
  player: Player;
  playerName: string;
  playerLevel: number;
  playerRank: string;
  npcRank: string;
  battleInfo: SettingsBattleInfo;
  playerSummary: ReturnType<typeof getCharacterStatus>;
  classData: { color: string; label: string };
  displayedWin: number;
  cutsceneOpen: boolean;
  dialogue: ReturnType<typeof useCutscene>["dialogue"];
};

/** Cards de comparação, barra de chance de vitória e extras da tela. */
export function BattleComparison({
  player,
  playerName,
  playerLevel,
  playerRank,
  npcRank,
  battleInfo,
  playerSummary,
  classData,
  displayedWin,
  cutsceneOpen,
  dialogue,
}: Props) {
  return (
    <>
      <h2 className={styles.center}>Configurações de Batalha</h2>
      <div className={styles.battleEntities}>
        <BattleCard
          spriteSrc={playerPath(
            `/${player.character}/expressions/default.webp`,
          )}
          name={playerName}
          level={playerLevel}
          rank={playerRank}
          stats={playerSummary}
        />
        <h2>VS</h2>
        <BattleCard
          spriteSrc={npcPath(`/${battleInfo.npcType}/right.webp`)}
          name={getNpcDisplayName(battleInfo.npcType)}
          subtitle={
            <span className={styles.npcClassLabel}>
              Classe:{" "}
              <span style={{ color: classData.color }}>
                {classData.label}
              </span>
            </span>
          }
          level={battleInfo.npcLevel}
          rank={npcRank}
          stats={[
            { label: "HP", value: Math.round(battleInfo.npcHp) },
            { label: "Dano", value: Math.round(battleInfo.npcDamage) },
            {
              label: "Armadura física",
              value: Math.round(battleInfo.npcArmor.physical),
            },
            {
              label: "Armadura mágica",
              value: Math.round(battleInfo.npcArmor.magical),
            },
          ]}
        />
      </div>

      <h2 className={styles.marginTop}>Chance de Vitória</h2>
      <div className={styles.probabilityBar}>
        <div
          className={styles.probabilityFill}
          style={{ width: `${displayedWin}%` }}
        />
        <span className={styles.probabilityText}>
          {Math.round(displayedWin)}%
        </span>
      </div>
      {cutsceneOpen && dialogue && player.character === "natsuki" && (
        <Talking
          name={dialogue.name}
          message={dialogue.message}
          src={dialogue.src}
          soundSrc={dialogue.soundSrc}
          autoAdvanceOnSound={dialogue.autoAdvanceOnSound}
        />
      )}
      <ComboList characterId={player.character} />

      <ElementChart />
    </>
  );
}
