import { MIRROR_NPC } from "@/utils/npc/mirrorSprite";
import { BattleHudFrame } from "@/components/Game/Battle/HUD/Frame";
import { usePlayer } from "@/contexts/PlayerContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { getRank, srcRank } from "@/gameRules/rank";
import { FRIENDLY_PVP_LEVEL } from "@/gameRules/battle/friendlyPvp";
import { getCharacterElementTypes } from "@/data/types/characterElementTypes";
import { getNpcElementTypes } from "@/data/types/npcElementTypes";
import { playerPath } from "@/utils/paths";
// import { CHARACTERS } from "@/data/options/characters";
import { PlayerHUDPanel } from "./PlayerPanel";
import { NPCHUDPanel } from "./NpcPanel";
import { PartnerHUDPanel } from "./PartnerPanel";
import { SummonHUDList } from "./SummonList";
import { AllyHUDList } from "./AllyList";
import type { BattleHudProps } from "./types";

export function BattleHUD({
  battle,
  npcType,
  npcLevel,
  summons,
  allies,
  isAlfa = false,
  npcSpecialGauge,
  playerForm,
  berserker,
  drikaSouls,
  machineGamaShield,
  machineGamaShieldMax,
  opponent = null,
  partner = null,
  pvpFriendly = false,
  forcedPlayerLevel,
}: BattleHudProps) {
  const { player } = usePlayer();
  const { progress } = useCharacterProgress();
  const playerName = localStorage.getItem("playerName") || "Protagonista";

  // const characterColor = CHARACTERS.find((c) => c.image === player.character);
  const savedLevel = progress[player.character]?.level ?? 1;
  const effectiveLevel = pvpFriendly
    ? FRIENDLY_PVP_LEVEL
    : (forcedPlayerLevel ?? savedLevel);
  const playerRank = `${srcRank(getRank(effectiveLevel))}`;
  const playerLevel = effectiveLevel;

  return (
    <>
      <PlayerHUDPanel
        // characterColor={characterColor!}
        character={player.character}
        playerForm={playerForm}
        playerName={playerName}
        playerRank={playerRank}
        playerLevel={playerLevel}
        playerElementTypes={getCharacterElementTypes(player.character)}
        hp={battle.playerHP}
        maxHp={battle.playerMaxHp}
        shield={battle.playerShield}
        berserker={berserker}
        drikaSouls={drikaSouls}
        machineGamaShield={machineGamaShield}
        machineGamaShieldMax={machineGamaShieldMax}
        delicia={battle.delicia}
        hitsToSpecial={battle.hitsToSpecial}
        blockGauge={battle.blockGauge}
        blockLimit={battle.blockLimit}
        energy={battle.energy}
        mana={battle.mana}
        maxMana={battle.manaMax}
      />

      {partner && <PartnerHUDPanel partner={partner} />}

      {opponent && (
        <NPCHUDPanel
          npcType={npcType ?? "dummy"}
          npcLevel={opponent.level}
          npcHP={battle.npcHP}
          npcMaxHp={opponent.maxHp}
          npcElementTypes={getCharacterElementTypes(opponent.character)}
          displayName={opponent.name}
          faceSrc={playerPath(`/${opponent.character}/face.webp`)}
        />
      )}

      {npcType && !opponent && (
        <NPCHUDPanel
          npcType={npcType}
          npcLevel={npcLevel}
          npcHP={battle.npcHP}
          npcMaxHp={battle.npcMaxHp}
          isAlfa={isAlfa}
          npcElementTypes={getNpcElementTypes(npcType)}
          faceSrc={
            npcType === MIRROR_NPC
              ? playerPath(`/${player.character}/face.webp`)
              : undefined
          }
          blockGauge={npcType === "piupiu" ? battle.npcBlockGauge : undefined}
          blockLimit={npcType === "piupiu" ? battle.npcBlockLimit : undefined}
          specialGauge={npcSpecialGauge}
        />
      )}

      <BattleHudFrame />

      {summons && summons.length > 0 && (
        <SummonHUDList summons={summons} npcType={npcType} />
      )}

      {allies && allies.length > 0 && <AllyHUDList allies={allies} />}
    </>
  );
}
