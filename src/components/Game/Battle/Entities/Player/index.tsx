import { PlayerBattle } from "@/components/Game/Entities/Player/Battle";
import { getActivePlayerStatusApplications } from "@/gameRules/battle/status/statusEffects";
import type { BlinkVisual } from "@/hooks/battle/player/characters/natsuki/blinkAnimation/types";
import type {
  BabidiShieldSide,
  BabidiShieldSides,
} from "@/utils/types/character/babidi";
import type { BabidiAttackVariant } from "@/utils/types/character/babidi/attack";

type Props = {
  player: Player;
  PLAYER_SIZE: number;
  weapon?: string;
  grabFlipped?: boolean;
  form?: "vastolordForm";
  /** Quadro da transformação do marshadow (0=screamOne … 3=transformated) ou null. */
  transformationFrame?: number | null;
  blinkVisual?: BlinkVisual | null;
  /** Ematron segurando a instância: troca o sprite para teleport.webp. */
  teleportSprite?: boolean;
  /** Durante o specialBackground: troca o sprite para preAtomic.webp. */
  preAtomic?: boolean;
  /** Vitória/derrota: troca o sprite para expressions/<tipo>.webp (battleOutro). */
  outroExpression?: "victory" | "defeat" | null;
  /** Halo.webp acima do sprite durante preparing/finalizating do "I Am Atomic". */
  atomicHalo?: boolean;
  /** Flash no sprite quando a explosion.webp da habilidade aparece. */
  atomicFlash?: boolean;
  /** Blink do teleporte da Expansão de Domínio do marshadow. */
  mugetsuBlink?: "out" | "in" | null;
  /** Pose de mão do sprite do ataque básico do babidi. */
  babidiAttackVariant?: BabidiAttackVariant;
  /** Controle do Machine Gama pelo jogador após a expansão de domínio. */
  babidiMachineGamaControl?: boolean;
  /** Modo Tóxico do babidi em curso. */
  babidiToxicForm?: boolean;
  /** Nonces dos shields de bloqueio do babidi por lado (`0` = inativo). */
  babidiShieldSides?: BabidiShieldSides;
  /** Encerra o shield de um lado quando ele termina o fade-out. */
  onBabidiShieldEnd?: (side: BabidiShieldSide, nonce: number) => void;
  hakai?: boolean;
  sigiloPhase?: string;
  /** Partículas de level-up do personagem local; o avatar remoto não as tem. */
  levelUpParticles?: boolean;
  nameTag?: string;
  /** Punho Divergente do natsuki: sprite de `habilities/divergentFist/`. */
  divergentFistActive?: boolean;
};

export function Player({
  player,
  PLAYER_SIZE,
  weapon,
  grabFlipped = false,
  form,
  transformationFrame = null,
  blinkVisual = null,
  teleportSprite = false,
  preAtomic = false,
  outroExpression = null,
  atomicHalo = false,
  atomicFlash = false,
  mugetsuBlink = null,
  babidiAttackVariant,
  babidiMachineGamaControl = false,
  babidiToxicForm = false,
  babidiShieldSides,
  onBabidiShieldEnd,
  hakai = false,
  sigiloPhase,
  levelUpParticles = true,
  nameTag,
  divergentFistActive = false,
}: Props) {
  const blinkSilhouette =
    player.character === "natsuki" && blinkVisual
      ? blinkVisual.teleported
        ? "white"
        : "black"
      : null;

  const activeStatuses = getActivePlayerStatusApplications(player);

  return (
    <PlayerBattle
      activeStatuses={activeStatuses}
      character={player.character}
      x={player.x}
      y={player.y}
      PLAYER_SIZE={PLAYER_SIZE}
      state={player.state}
      direction={player.battleDirection}
      weapon={weapon}
      grabbedUntil={player.grabbedUntil}
      grabFlipped={grabFlipped}
      form={form}
      transformationFrame={transformationFrame}
      blinkSilhouette={blinkSilhouette}
      teleportSprite={teleportSprite}
      preAtomic={preAtomic}
      outroExpression={outroExpression}
      atomicHalo={atomicHalo}
      atomicFlash={atomicFlash}
      mugetsuBlink={mugetsuBlink}
      babidiAttackVariant={babidiAttackVariant}
      babidiMachineGamaControl={babidiMachineGamaControl}
      babidiToxicForm={babidiToxicForm}
      babidiShieldSides={babidiShieldSides}
      onBabidiShieldEnd={onBabidiShieldEnd}
      levelUpParticles={levelUpParticles}
      nameTag={nameTag}
      hakai={hakai}
      sigiloPhase={sigiloPhase}
      basicComboStep={player.basicComboStep}
      divergentFistActive={divergentFistActive}
    />
  );
}
