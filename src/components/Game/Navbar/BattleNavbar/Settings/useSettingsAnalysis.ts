import { useEffect, useMemo, useRef, useState } from "react";

import { usePlayer } from "@/contexts/PlayerContext";
import { useBattleInfo } from "@/contexts/Battle/BattleInfoContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { useTitles } from "@/contexts/Navbar/TitleContext";
import { useCutscene } from "@/hooks/interaction/cutscene/useCutscene";
import { useVolumeControls } from "@/hooks/menu/config/useVolumeControls";
import { formatRank, getRank } from "@/gameRules/rank";
import { getCharacterElementTypes } from "@/data/types/characterElementTypes";
import { CLASS_DATA } from "@/data/npc";
import { getCharacterStatus } from "@/data/player/stats";
import { defineDialogue } from "@/data/dialogues/defineDialogue";
import { soundEffectPath } from "@/utils/paths";

import { buildSettingsPlayerStats, computeWinProbability } from "./settingsStats";

/**
 * Estado e cálculos da tela de configurações da batalha: volume, comparativo
 * de stats com o NPC, chance de vitória animada e diálogo do Natsuki.
 */
export function useSettingsAnalysis() {
  const volume = useVolumeControls(true);
  const battleInfoCtx = useBattleInfo();
  const { player } = usePlayer();
  const { progress } = useCharacterProgress();
  const { getBonus } = useTitles();

  const playerLevel = progress[player.character]?.level ?? 1;
  const playerRank = formatRank(getRank(playerLevel));
  const playerName = localStorage.getItem("playerName") || "Protagonista";

  const battleInfo = battleInfoCtx?.battleInfo;
  const npcRank = battleInfo
    ? formatRank(getRank(battleInfo.npcLevel))
    : playerRank;

  const playerElementTypes = useMemo(
    () => getCharacterElementTypes(player.character),
    [player.character],
  );

  const playerStats = useMemo(
    () => buildSettingsPlayerStats(player.character, progress, getBonus),
    [player.character, progress, getBonus],
  );

  const winProbability = useMemo(
    () => computeWinProbability(battleInfo, playerStats, playerElementTypes),
    [battleInfo, playerStats, playerElementTypes],
  );

  const [displayedWin, setDisplayedWin] = useState(0);
  const displayedWinRef = useRef(0);

  useEffect(() => {
    if (winProbability === null) return;

    const from = displayedWinRef.current;
    const to = winProbability;
    const duration = 2000;
    let segStart = 0;
    let rafId = 0;

    function tick(ts: number) {
      if (segStart === 0) segStart = ts;
      const elapsed = ts - segStart;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - (1 - t) * (1 - t) * (1 - t);
      const value = from + (to - from) * eased;
      displayedWinRef.current = value;
      setDisplayedWin(value);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [winProbability, playerStats]);

  const classData = battleInfo ? CLASS_DATA[battleInfo.npcClass] : null;

  const playerSummary = playerStats
    ? getCharacterStatus({
        hp: playerStats.maxHp,
        strength: playerStats.strength,
        technique: playerStats.technique,
        spirit: playerStats.spirit,
        resistance: playerStats.resistance,
        tenacity: playerStats.tenacity,
        armor: playerStats.armor,
        shield: playerStats.shield,
        vampirism: playerStats.vampirism,
        universalVampirism: playerStats.universalVampirism,
        reflect: playerStats.reflect,
        maxHpDamageBonus: playerStats.maxHpDamageBonus,
        trueDamage: playerStats.trueDamage,
      })
    : null;

  // Diálogo dinâmico para o Natsuki com a chance de vitória atual
  const natsukiDialogue = useMemo(() => {
    if (winProbability === null) return null;
    return defineDialogue([
      [
        "janelaSistema",
        `As chances são de ${Math.round(winProbability)}% e aí, você perderia?`,
      ],
      {
        who: "protagonista",
        message: "Nah i'd win.",
        expression: "victory",
        soundSrc: soundEffectPath("player/characters/natsuki/nah-id-win.mp3"),
      },
    ]);
  }, [winProbability]);

  const cutscene = useCutscene({
    dialogue: natsukiDialogue ?? [],
    playOnce: false,
  });

  return {
    volume,
    player,
    playerName,
    playerLevel,
    playerRank,
    battleInfo,
    npcRank,
    playerStats,
    playerSummary,
    winProbability,
    displayedWin,
    classData,
    cutscene,
  };
}
