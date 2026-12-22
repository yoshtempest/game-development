import { Ally } from "./Ally";
import { Pet } from "./Pet";
import { Player } from "./Player";
import type { BattleEntitiesProps } from "./types";

type Props = BattleEntitiesProps & {
  battleScaleX: number;
  battleScaleY: number;
};

/** Aliados, pet e sprite do jogador. */
export function BattlePlayerEntities({
  allies = [],
  pet,
  TILE_SIZE,
  player,
  PLAYER_SIZE,
  weapon,
  grabFlipped = false,
  playerForm,
  transformationFrame = null,
  blinkVisual = null,
  ematronClone = null,
  preAtomic = false,
  outroExpression = null,
  atomicHalo = false,
  atomicFlash = false,
  mugetsuBlink = null,
  babidiAttackVariant,
  babidiMachineGamaControl = false,
  babidiToxicFormActive = false,
  babidiShieldSides,
  onBabidiShieldEnd,
  hakai = false,
  sigiloPhase,
  layer = "full",
  playerNameTag,
  divergentFistActive = false,
  healPulse = 0,
  hidePlayer = false,
}: Props) {
  return (
    <>
      <Ally allies={allies} TILE_SIZE={TILE_SIZE} />

      <Pet pet={pet} TILE_SIZE={TILE_SIZE} />

      <Player
        player={player}
        PLAYER_SIZE={PLAYER_SIZE}
        weapon={weapon}
        grabFlipped={grabFlipped}
        form={playerForm}
        transformationFrame={transformationFrame}
        blinkVisual={blinkVisual}
        teleportSprite={ematronClone != null}
        preAtomic={preAtomic}
        outroExpression={outroExpression}
        atomicHalo={atomicHalo}
        atomicFlash={atomicFlash}
        mugetsuBlink={mugetsuBlink}
        babidiAttackVariant={babidiAttackVariant}
        babidiMachineGamaControl={babidiMachineGamaControl}
        babidiToxicForm={babidiToxicFormActive}
        babidiShieldSides={babidiShieldSides}
        onBabidiShieldEnd={onBabidiShieldEnd}
        hakai={hakai}
        sigiloPhase={sigiloPhase}
        levelUpParticles={layer === "full"}
        nameTag={playerNameTag}
        divergentFistActive={divergentFistActive}
        healPulse={healPulse}
      />
      {!hidePlayer && (
        <Player
          player={player}
          PLAYER_SIZE={PLAYER_SIZE}
          weapon={weapon}
          grabFlipped={grabFlipped}
          form={playerForm}
          transformationFrame={transformationFrame}
          blinkVisual={blinkVisual}
          teleportSprite={ematronClone != null}
          preAtomic={preAtomic}
          outroExpression={outroExpression}
          atomicHalo={atomicHalo}
          atomicFlash={atomicFlash}
          mugetsuBlink={mugetsuBlink}
          babidiAttackVariant={babidiAttackVariant}
          babidiMachineGamaControl={babidiMachineGamaControl}
          babidiToxicForm={babidiToxicFormActive}
          babidiShieldSides={babidiShieldSides}
          onBabidiShieldEnd={onBabidiShieldEnd}
          hakai={hakai}
          sigiloPhase={sigiloPhase}
          levelUpParticles={layer === "full"}
          nameTag={playerNameTag}
          divergentFistActive={divergentFistActive}
          healPulse={healPulse}
        />
      )}
    </>
  );
}
