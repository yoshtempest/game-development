import type { MachineGamaState } from "@/hooks/battle/player/characters/babidi/domainExpansion/useBabidiDomainExpansion";
import type { YvelFallingWeapon } from "@/hooks/battle/player/characters/yvel/fallingWeapons/types";
import type { YvelThrownWeapon } from "@/hooks/battle/player/characters/yvel/throwWeapon/types";
import type { NPCBattleState } from "@/utils/types/npc/npc";
import type {
  GroundPaper,
  FlyingPaper,
  StuckPaper,
  LaserBeam,
} from "@/services/npc/attacks/maugrelo/state";

import type { PetState } from "@/hooks/battle/player/pets/pet/types";
import type { CoffinState } from "@/hooks/battle/summon/coffinAnimation/types";
import type { EmatronForms } from "@/gameRules/battle/characters/ematron/forms";
import type { AirBubbleVisual } from "@/gameRules/battle/characters/srGuaxinim/airBubble";
import type { StrayCatCast } from "@/gameRules/battle/characters/srGuaxinim/strayCat";
import type { KillerQueenOverlay } from "@/utils/types/character/srGuaxinim";
import type { ExtraPunchVisual } from "@/utils/types/character/srGuaxinim";
import type { BattleLootBag } from "@/utils/types/battle/loot";
import type { BlinkVisual } from "@/hooks/battle/player/characters/natsuki/blinkAnimation/types";
import type { EmatronCloneVisual } from "@/utils/types/character/ematron";
import type { GenkiDamaVisual } from "@/utils/types/character/ematron";
import type { VastolordLaserBeam } from "@/gameRules/battle/characters/marshadow/vastolordLaser";
import type { MachineGamaLaserBeam } from "@/gameRules/battle/characters/babidi/machineGamaLaser";
import type { KamehamehaEffect } from "@/gameRules/battle/characters/ematron/kamehameha";
import type { GranReyCeroEffect } from "@/gameRules/battle/characters/marshadow/granReyCero";
import type { CutInEnemieOverlay } from "@/utils/types/battle/cutInEnemie";
import type { AtomicExplosion, AtomicCut } from "@/utils/types/battle/atomic";
import type {
  MugetsuSweep,
  MugetsuBlink,
  MugetsuDisintegrationTarget,
} from "@/utils/types/battle/mugetsu";
import type {
  BabidiBombDropVisual,
  BabidiCloneVisual,
  BabidiEnergyProjectile,
  BabidiMissileProjectile,
  BabidiShieldSide,
  BabidiShieldSides,
} from "@/utils/types/character/babidi";
import type { BabidiAttackVariant } from "@/utils/types/character/babidi/attack";
import type {
  BombKartVisual,
  DomainKart,
} from "@/gameRules/battle/characters/srGuaxinim/kartDomain";
import type { EscanorSun } from "@/gameRules/battle/characters/samurion/escanorDomain";
import type { SamuelWeaponVisual } from "@/gameRules/battle/characters/samurion/weaponSkills";
import type { GutsSlash } from "@/gameRules/battle/characters/samurion/gutsSkills";
import type { YraVisual } from "@/hooks/battle/player/characters/yra/types";
import type { MageVisual } from "@/hooks/battle/player/characters/mage/types";
import type { LaricellVisual } from "@/hooks/battle/player/characters/laricell/types";
import type { PetSkillVisual } from "@/hooks/battle/player/pets/petSkill/types";
import type { NatsukiSphere } from "@/utils/types/character/natsuki";

export type BattleEntitiesBattle = {
  piercings: { id: number; x: number; y: number }[];
  isExploding: boolean;
  npcPhase: number;
  isNpcDying: boolean;
  /**
   * HP do NPC principal, só para a piscada de dano do sprite. Opcional porque
   * o visual remoto (co-op/PvP) não carrega HP.
   */
  npcHP?: number;
  /** O Rei Piu virou ovo de fênix. */
  isNpcEgg?: boolean;
};

export type BattleEntityPositioning = {
  battleScaleX: number;
  battleScaleY: number;
};

export type MainNpcState = NPCBattleState & {
  projectile: Projectile | null;
  projectiles: Projectile[];
  groundPapers: GroundPaper[];
  stuckPapers: StuckPaper[];
  flyingPaper: FlyingPaper | null;
  laser: LaserBeam | null;
};

export type Props = {
  npc: MainNpcState;
  player: Player;
  battle: BattleEntitiesBattle;
  npcType: string;
  summons: SummonedNpc[];
  allies: SummonedNpc[];
  coffins: CoffinState[];
  pet: PetState;
  lootBags?: BattleLootBag[];
  npcClass?: NPCClass;
  TILE_SIZE: number;
  PLAYER_SIZE: number;
  grabFlipped?: boolean;
  isAlfa?: boolean;
  playerProjectile?: PlayerSpecialProjectile | null;
  killerQueen?: KillerQueenOverlay | null;
  bombTargets?: BombTarget[];
  killerQueenSprite?: (sprite: KillerQueenOverlay["sprite"]) => string;
  bombSprite?: string;
  explosionSprite?: string;
  extraPunches?: ExtraPunchVisual[];
  extraPunchSprite?: string;
  weapon?: string;
  /** Pasta de sprites do marshadow durante a Forma Vastolord. */
  playerForm?: "vastolordForm";
  /** Quadro da transformação do marshadow (0=screamOne … 3=transformated) ou null. */
  transformationFrame?: number | null;
  /** Estado da coreografia do blink do natsuki (silhuetas de origem/destino). */
  blinkVisual?: BlinkVisual | null;
  /** Cópia de silhueta do Ematron durante o hold da instância. */
  ematronClone?: EmatronCloneVisual | null;
  /** Esfera da Genki Dama do Ematron (preparando ou voando). */
  genkiDamaVisual?: GenkiDamaVisual | null;
  /** Feixe do Laser da Forma Vastolord do marshadow. */
  vastolordLaser?: VastolordLaserBeam | null;
  /** Feixe de Kamehameha do ematron (em curso, ou null). */
  kamehameha?: KamehamehaEffect | null;
  /** Laser dos olhos do Machine Gama (em curso, ou null). */
  machineGamaLaser?: MachineGamaLaserBeam | null;
  granReyCeroEffect?: GranReyCeroEffect | null;
  /** CutInEnemie do marshadow sobrepondo o NPC atingido. */
  cutInEnemie?: CutInEnemieOverlay | null;
  /** NPC em sangramento (bloodIcon acima da imagem). */
  npcBleeding?: boolean;
  /** Durante o specialBackground: jogador troca para o sprite preAtomic.webp. */
  preAtomic?: boolean;
  /** Vitória/derrota: jogador troca para expressions/<tipo>.webp (battleOutro). */
  outroExpression?: "victory" | "defeat" | null;
  /**
   * Resultado do ponto de vista do NPC (inverso do player). Quando definido, o
   * NPC troca para `victory.webp`/`defeat.webp` e ignora o fade-out da morte —
   * ele entra em cena antes da fase de outro do player, como o player faz.
   */
  npcOutroResult?: "victory" | "defeat" | null;
  /**
   * Esconde o sprite do player local: a cinemática do "Retrocesso Temporal"
   * (#284) desenha a própria cópia dele saindo pelo portal.
   */
  hidePlayer?: boolean;
  /** Halo.webp acima do jogador durante preparing/finalizating do "I Am Atomic". */
  atomicHalo?: boolean;
  /** Flash no sprite do jogador na explosão do "I Am Atomic". */
  atomicFlash?: boolean;
  /** Explosão centrada no alvo (inimigo de maior vida máxima). */
  atomicExplosion?: AtomicExplosion | null;
  /** CutInEnemie sobre cada inimigo atingido dentro do raio. */
  atomicCuts?: AtomicCut[];
  /** Varredura do mugetsuEffect da Expansão de Domínio do marshadow. */
  mugetsuSweep?: MugetsuSweep | null;
  /** Blink do teleporte da Expansão de Domínio. */
  mugetsuBlink?: MugetsuBlink;
  /** Alvos sendo desintegrados em pó pela varredura. */
  disintegrating?: MugetsuDisintegrationTarget[];
  domainExpansionActive?: boolean;
  /** Projéteis de energia do ataque básico do babidi. */
  babidiEnergyProjectiles?: BabidiEnergyProjectile[];
  babidiMissileProjectiles?: BabidiMissileProjectile[];
  /** Chuva de armas do domínio do Yvel. */
  yvelFallingWeapons?: readonly YvelFallingWeapon[];
  /** Arma arremessada pelo Yvel, em voo. */
  yvelThrownWeapon?: YvelThrownWeapon | null;
  fishingNet?: { x: number; y: number } | null;
  /** Efeitos das habilidades da Laricell (parede, fumaça, forma). */
  laricellVisual?: LaricellVisual | null;
  /** Carrinho-bomba do SrGuaxinim (andando ou explodindo). */
  bombKartVisual?: BombKartVisual | null;
  airBubbleVisual?: AirBubbleVisual | null;
  /** Bolhas da Stray Cat do SrGuaxinim. */
  strayCatVisual?: StrayCatCast | null;
  ematronForms?: EmatronForms;
  /** Carrinhos da Expansão de Domínio do srGuaxinim. */
  domainKarts?: readonly DomainKart[];
  /** Magias da Camy Kaze e do Levi em cena. */
  mageVisual?: MageVisual;
  /** Magias e portais da Yra em cena. */
  yraVisual?: YraVisual;
  /** Cortes do airSlash do samurion em voo. */
  gutsSlashes?: readonly GutsSlash[];
  /** Lança e pedras do samurion com o martelo da Diane. */
  samuelWeaponVisual?: SamuelWeaponVisual;
  /** Sol do domínio do samurion (machado do Escanor), ou o clarão dele. */
  escanorSun?: EscanorSun | null;
  /** O NPC principal virou cinzas (sol do Escanor). */
  npcAshes?: boolean;
  /** Visual da última habilidade do pet (gato da Rapariga, tornado, tsunami). */
  petSkillVisual?: PetSkillVisual | null;
  babidiClones?: BabidiCloneVisual[];
  /** Portal/bomba/explosão da Energia Dimensional do babidi. */
  babidiBombDrop?: BabidiBombDropVisual | null;
  /** Pose de mão do sprite do ataque básico do babidi. */
  babidiAttackVariant?: BabidiAttackVariant;
  babidiMachineGamaControl?: boolean;
  /** Machine Gama antes de o jogador assumir o controle. */
  babidiMachineGama?: MachineGamaState;
  /** Modo Tóxico do babidi em curso: sprite `toxicForm/` ou tint verde. */
  babidiToxicFormActive?: boolean;
  /** Nonces dos shields de bloqueio do babidi por lado (`0` = inativo). */
  babidiShieldSides?: BabidiShieldSides;
  /** Encerra o shield de um lado quando ele termina o fade-out. */
  onBabidiShieldEnd?: (side: BabidiShieldSide, nonce: number) => void;
  /** Furo no sprite do NPC quando a purple o mata (junto com `isDying`). */
  purpleHole?: boolean;
  hakai?: boolean;
  sigiloPhase?: string;
  /**
   * PvP: o NPC é o proxy do oponente. A colisão/hitbox continuam no NPC, mas
   * quem aparece na tela é o avatar do outro jogador.
   */
  hideMainNpc?: boolean;
  /**
   * `"remotePlayer"`: camada do outro jogador online — renderiza o avatar dele
   * e tudo que as habilidades dele geram, sem NPC, inimigos nem loot (esses já
   * existem na cena local).
   */
  layer?: "full" | "remotePlayer";
  /** Nick acima do avatar (só a camada do jogador remoto usa). */
  playerNameTag?: string;
  /**
   * Punho Divergente do natsuki: troca o sprite para `habilities/divergentFist/`
   * nos estados que têm arte. Viaja no `battleVisuals` para o outro cliente.
   */
  divergentFistActive?: boolean;
  /** Contador de curas do jogador, para a animação de cura. */
  healPulse?: number;
};

export type BattleEntitiesProps = Props & {
  sphere?: NatsukiSphere | null;
};
