import { VolumeSection } from "@/components/Game/Navbar/ExploreNavbar/Config/Volume";

import { BattleComparison } from "./BattleComparison";
import { useSettingsAnalysis } from "./useSettingsAnalysis";
import styles from "./styles.module.css";

/**
 * Tela "Configurações" do menu da batalha.
 *
 * Além do comparativo com o NPC, traz o mesmo controle de volume da config de
 * exploração (`VolumeSection` + `useVolumeControls`): sem ele, o jogador
 * precisava sair da batalha para mexer no som. O volume fica fora do bloco
 * condicionado a `battleInfo` para estar disponível mesmo antes do NPC
 * publicar os stats.
 */
export function Settings() {
  const {
    volume,
    player,
    playerName,
    playerLevel,
    playerRank,
    battleInfo,
    npcRank,
    playerStats,
    playerSummary,
    displayedWin,
    classData,
    cutscene,
  } = useSettingsAnalysis();

  const dialogue = cutscene.dialogue;

  return (
    <div className="containerOfNavbar">
      <div className={`${styles.battleContainer} `}>
        <VolumeSection {...volume} containerDirection="row" />
        {battleInfo && playerStats && classData && playerSummary && (
          <BattleComparison
            player={player}
            playerName={playerName}
            playerLevel={playerLevel}
            playerRank={playerRank}
            npcRank={npcRank}
            battleInfo={battleInfo}
            playerSummary={playerSummary}
            classData={classData}
            displayedWin={displayedWin}
            cutsceneOpen={cutscene.isOpen}
            dialogue={dialogue}
          />
        )}
      </div>
    </div>
  );
}
