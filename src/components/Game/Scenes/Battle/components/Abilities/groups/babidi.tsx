import { BombButton } from "@/components/Game/Battle/Buttons/Babidi/Bomb";
import { NetButton } from "@/components/Game/Battle/Buttons/Babidi/Net";
import { GenericAbilityButton } from "@/components/Game/Battle/Buttons/GenericAbilityButton";
import { BabidiDomainConstants } from "@/data/characters/babidi";
import { npcPathProjectile, playerAbilityPath } from "@/utils/paths";
import type { AbilityGroupProps } from "./types";

/** Arte do Machine Gama usada de fundo nos botões dele. */
const machineGamaArt = (file: string) =>
  playerAbilityPath("babidi", "domainExpansion", `machineGama/${file}`);

/** Botões do Babidi: bomba, rede, forma tóxica e autodestruição da Gama. */
export function BabidiGroup({
  scene,
  abilitySlotsRef,
  battleMana,
  controlsDisabled,
  isLocked,
}: AbilityGroupProps) {
  const {
    player,
    babidiBombDropPress,
    babidiBombDropUsable,
    babidiBombDropRemaining,
    babidiToxicFormPress,
    babidiToxicFormUsable,
    babidiToxicFormRemaining,
    fishingNetPress,
    fishingNetUsable,
    fishingNetRemaining,
    babidiMachineGamaControl,
    babidiMachineGamaSelfDestruct,
    babidiMachineGamaThrustersPress,
    babidiMachineGamaLaser,
  } = scene;
  if (player.character !== "babidi") return null;

  // Dentro do Machine Gama só valem as habilidades dele: as do Babidi somem da
  // barra (e dos atalhos) até ele voltar à própria forma.
  const isBabidiForm = !player.machineGamaControl;
  const bombUnlocked = isBabidiForm && !isLocked("dimensionalPortal");
  const netUnlocked = isBabidiForm && !isLocked("fishingNet");
  const toxicFormUnlocked = isBabidiForm && !isLocked("toxicForm");

  // Sem energia não dá para ligar, mas desligar continua valendo.
  const thrustersDisabled =
    !player.machineGamaThrusters &&
    battleMana != null &&
    battleMana.playerMana < BabidiDomainConstants.THRUSTERS_COST;

  if (bombUnlocked) {
    abilitySlotsRef.current.push({
      click: babidiBombDropPress,
      disabled: controlsDisabled || !babidiBombDropUsable,
      hold: false,
      abilityId: "dimensionalPortal",
      remaining: babidiBombDropRemaining,
    });
  }
  if (netUnlocked) {
    abilitySlotsRef.current.push({
      click: fishingNetPress,
      disabled: controlsDisabled || !fishingNetUsable,
      hold: false,
      abilityId: "fishingNet",
      remaining: fishingNetRemaining,
    });
  }
  if (toxicFormUnlocked) {
    abilitySlotsRef.current.push({
      click: babidiToxicFormPress,
      disabled: controlsDisabled || !babidiToxicFormUsable,
      hold: false,
      abilityId: "toxicForm",
      remaining: babidiToxicFormRemaining,
    });
  }

  return (
    <>
      {bombUnlocked && (
        <BombButton
          ready={babidiBombDropUsable}
          remaining={babidiBombDropRemaining}
          disabled={controlsDisabled || !babidiBombDropUsable}
          onClick={babidiBombDropPress}
        />
      )}
      {netUnlocked && (
        <NetButton
          ready={fishingNetUsable}
          remaining={fishingNetRemaining}
          disabled={controlsDisabled || !fishingNetUsable}
          onClick={fishingNetPress}
        />
      )}
      {toxicFormUnlocked && (
        <GenericAbilityButton
          characterId="babidi"
          abilityId="toxicForm"
          accent="#6cff3a"
          ready={babidiToxicFormUsable}
          remaining={babidiToxicFormRemaining}
          disabled={controlsDisabled || !babidiToxicFormUsable}
          onClick={babidiToxicFormPress}
        />
      )}
      {babidiMachineGamaControl &&
        (() => {
          // O botão do Machine Gama é sempre usável (a própria condição é o
          // gate), mas ocupa lugar na barra: sem slot aqui os índices seguintes
          // (domínio) passam a apontar para o botão errado no clique e no
          // atalho.
          abilitySlotsRef.current.push({
            click: babidiMachineGamaSelfDestruct,
            disabled: false,
            hold: false,
            abilityId: "machineGamaSelfDestruct",
          });
          return (
            <GenericAbilityButton
              characterId="babidi"
              abilityId="machineGamaSelfDestruct"
              background={npcPathProjectile("/explosion.webp")}
              ready={true}
              disabled={false}
              onClick={babidiMachineGamaSelfDestruct}
            />
          );
        })()}
      {player.machineGamaControl &&
        (() => {
          // `controlsDisabled` é sempre true sob o Machine Gama: a guarda de
          // pausa e lock fica no próprio press.
          abilitySlotsRef.current.push({
            click: babidiMachineGamaThrustersPress,
            disabled: thrustersDisabled,
            hold: false,
            abilityId: "machineGamaThrusters",
          });
          return (
            <GenericAbilityButton
              characterId="babidi"
              abilityId="machineGamaThrusters"
              accent="#38bdf8"
              background={machineGamaArt("falling.webp")}
              ready={!thrustersDisabled}
              disabled={thrustersDisabled}
              onClick={babidiMachineGamaThrustersPress}
            />
          );
        })()}
      {player.machineGamaControl &&
        (() => {
          abilitySlotsRef.current.push({
            click: babidiMachineGamaLaser.press,
            disabled: !babidiMachineGamaLaser.usable,
            hold: false,
            abilityId: "machineGamaLaser",
            remaining: babidiMachineGamaLaser.remaining,
          });
          return (
            <GenericAbilityButton
              characterId="babidi"
              abilityId="machineGamaLaser"
              accent="#ef4444"
              background={machineGamaArt("laser.webp")}
              ready={babidiMachineGamaLaser.usable}
              remaining={babidiMachineGamaLaser.remaining}
              disabled={!babidiMachineGamaLaser.usable}
              onClick={babidiMachineGamaLaser.press}
            />
          );
        })()}
    </>
  );
}
