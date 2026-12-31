import { formatCompactNumber } from "@/utils/formatCompactNumber";
import { HealthBar } from "@/components/Game/Battle/HUD/HealthBar";
import { Deliciometro } from "@/components/Game/Battle/HUD/Deliciometro";
import { BlockGauge } from "@/components/Game/Battle/HUD/BlockGauge";
import { EnergyBar } from "@/components/Game/Battle/HUD/EnergyBar";
import { DrikaSoulsHud } from "@/components/Game/Battle/HUD/DrikaSouls";
import { ElementBadges } from "@/components/Game/Battle/HUD/ElementBadges";
import { ONE_THOUSAND_MS } from "@/data/ms";
import { playerPath } from "@/utils/paths";
import type { ElementType } from "@/utils/types/battle/element";
import type {
  BerserkerHud,
  DrikaSoulsHudState,
} from "@/components/Game/Battle/HUD/types";
import {
  BERSERKER_ARMOR_DURATION_MS,
  BERSERKER_FURY_MAX,
} from "@/data/characters/samurion/berserker";
import styles from "@/components/Game/Battle/HUD/styles.module.css";
import { getEnergyName, hasManaBar } from "@/gameRules/battle/mana";
import { isDomainExpansionUnlocked } from "@/gameRules/player/abilityUnlock";
// import { characterFaceStyle } from "@/utils/character/elementFace";
// import type { CharacterOption } from "@/utils/types/player/character";

type Props = {
  // characterColor: CharacterOption & { unlockedDate?: string | null };
  character: CharacterId;
  /** Forma especial ativa (Forma Vastolord do marshadow): troca a face para a da forma. */
  playerForm?: "vastolordForm";
  playerName: string;
  playerRank: string;
  playerLevel: number;
  playerElementTypes?: readonly ElementType[];
  hp: number;
  maxHp: number;
  shield: number;
  berserker?: BerserkerHud;
  drikaSouls?: DrikaSoulsHudState;
  machineGamaShield?: number;
  machineGamaShieldMax?: number;
  delicia: number;
  hitsToSpecial: number;
  blockGauge: number;
  blockLimit: number;
  energy?: number;
  mana?: number;
  maxMana?: number;
};

export function PlayerHUDPanel({
  // characterColor,
  character,
  playerForm,
  playerName,
  playerLevel,
  playerElementTypes,
  hp,
  maxHp,
  shield,
  berserker,
  drikaSouls,
  machineGamaShield = 0,
  machineGamaShieldMax = 0,
  delicia,
  hitsToSpecial,
  blockGauge,
  blockLimit,
  energy,
  mana,
  maxMana,
}: Props) {
  const hasMachineGama = machineGamaShield > 0 && machineGamaShieldMax > 0;

  return (
    <div className={styles.container} style={{ left: 10, top: 10 }}>
      <div>
        <img
          loading="lazy"
          decoding="async"
          src={
            playerForm === "vastolordForm"
              ? playerPath(`/${character}/inFight/vastolordForm/face.webp`)
              : playerPath(`/${character}/face.webp`)
          }
          alt="Player HUD"
          className="hudImage"
          // style={characterFaceStyle(characterColor.image)}
        />
        <BlockGauge blockGauge={blockGauge} blockLimit={blockLimit} />
      </div>
      <div className={styles.playerInfo}>
        <div className={styles.nameRow}>
          <h2 className={`${"hudName"} ${styles.playerName}`}>
            {playerName} - Nv.{playerLevel}
          </h2>
          {playerElementTypes && <ElementBadges types={playerElementTypes} />}
        </div>

        <div className="hudFlexRow">
          <div>
            {hasMachineGama ? (
              // Uma barra em duas metades: a vida do Machine Gama é gasta antes
              // e passa do máximo do personagem (issue #709).
              <div className={styles.splitHealth}>
                <HealthBar hp={hp} maxHp={maxHp} />
                <div className={styles.gamaTrack} title="Vida do Machine Gama">
                  <div
                    className={styles.gamaFill}
                    style={{
                      width: `${Math.min(100, (machineGamaShield / machineGamaShieldMax) * 100)}%`,
                    }}
                  />
                  <span className={styles.gamaText}>
                    MG {formatCompactNumber(Math.ceil(machineGamaShield))}
                  </span>
                </div>
              </div>
            ) : (
              <HealthBar hp={hp} maxHp={maxHp} />
            )}
            {shield > 0 && (
              <div className="shieldTrack">
                <div
                  className="shieldFill"
                  style={{
                    width: `${Math.min(100, (shield / maxHp) * 100)}%`,
                  }}
                />
              </div>
            )}
            {energy != null && <EnergyBar label="REIRYOKU" value={energy} />}
            {character === "drika" && drikaSouls && (
              <DrikaSoulsHud
                souls={drikaSouls.souls}
                chargingSouls={drikaSouls.chargingSouls}
              />
            )}
            {hasManaBar(character) && mana != null && maxMana != null && (
              <EnergyBar
                // O rótulo sai da mesma fonte que o menu de Status
                // (`getEnergyName`): nada de tabela paralela aqui.
                label={getEnergyName(character).toUpperCase()}
                value={mana}
                max={maxMana}
                tone={character === "natsuki" ? "cursed" : "mana"}
              />
            )}
            {berserker && (
              <EnergyBar
                label={berserker.active ? "BERSERKER" : "FÚRIA"}
                value={
                  berserker.active
                    ? Math.ceil(berserker.remainingMs / ONE_THOUSAND_MS)
                    : berserker.fury
                }
                max={
                  berserker.active
                    ? BERSERKER_ARMOR_DURATION_MS / ONE_THOUSAND_MS
                    : BERSERKER_FURY_MAX
                }
                tone="cursed"
              />
            )}
            {isDomainExpansionUnlocked(character, playerLevel) && (
              <Deliciometro delicia={delicia} hitsToSpecial={hitsToSpecial} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
