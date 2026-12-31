import type { RefObject } from "react";

import type { SamuelWeapon } from "@/data/characters/samurion/grimoire";
import type { useBattleSystem } from "@/hooks/battle/main/battleSystem/useSystem";
import type { useNpcAI } from "@/hooks/battle/npc/ai/useAi";
import type { useChargeEnergy } from "@/hooks/battle/charge/useChargeEnergy";
import type { useSrGuaxinimOraPunch } from "@/hooks/battle/player/characters/srGuaxinim/oraPunch/useOraPunch";
import type { useSrGuaxinimKillerQueen } from "@/hooks/battle/player/characters/srGuaxinim/killerQueen/useKillerQueen";
import type { useKokusenAnimation } from "@/hooks/battle/player/characters/natsuki/useKokusenAnimation";
import type { useBlackFlashAnimation } from "@/hooks/battle/player/characters/natsuki/useBlackFlashAnimation";
import type { useSpecialIntro } from "@/hooks/battle/modals/specialIntro/useSpecialIntro";
import type { RewindResurrection } from "@/utils/types/battle/rewind";
import type { usePlayerSpecialProjectile } from "@/hooks/battle/player/playerSpecialProjectile/usePlayerSpecialProjectile";
import type { useCoffinAnimation } from "@/hooks/battle/summon/coffinAnimation/useCoffinAnimation";
import type { useNpcSetup } from "@/hooks/battle/npc/useSetup";
import type { useEmatronClone } from "@/hooks/battle/player/characters/ematron/clone/useClone";
import type { useEmatronGenkiDama } from "@/hooks/battle/player/characters/ematron/genkiDama/useGenkiDama";
import type { useVastolordLaser } from "@/hooks/battle/player/characters/marshadow/vastolordLaser/useVastolordLaser";
import type { useKamehameha } from "@/hooks/battle/player/characters/ematron/kamehameha/useKamehameha";
import type { useAtomic } from "@/hooks/battle/player/characters/marshadow/atomic/useAtomic";
import type { useMugetsuExpansion } from "@/hooks/battle/player/characters/marshadow/mugetsuExpansion/useMugetsuExpansion";
import type { useGranReyCero } from "@/hooks/battle/player/characters/marshadow/granReyCero/useGranReyCero";
import type { MageSpellsApi } from "@/hooks/battle/player/characters/mage/types";
import type { EscanorDomainApi } from "@/hooks/battle/player/characters/samurion/useEscanorDomain";
import type { SamuelWeaponSkillsApi } from "@/hooks/battle/player/characters/samurion/useWeaponSkills";
import type { GutsSkillsApi } from "@/hooks/battle/player/characters/samurion/guts/types";
import type { YraSealsApi } from "@/hooks/battle/player/characters/yra/types";
import type { MageElementsApi } from "@/hooks/battle/player/characters/mage/useMageElements";
import type { YvelFallingWeaponsApi } from "@/hooks/battle/player/characters/yvel/fallingWeapons/types";
import type { YvelThrowApi } from "@/hooks/battle/player/characters/yvel/throwWeapon/types";
import type { UnlimitedBladeWorksApi } from "@/hooks/battle/player/characters/yvel/useUnlimitedBladeWorks";
import type { CameraFocus } from "@/hooks/battle/effects/cameraSequence/useCameraSequence";
import type { DrikaAbilitiesApi } from "@/hooks/battle/player/characters/drika/useDrikaAbilities";
import type { CharacterId } from "@/data/characters/list";

import type { CharactersProgress } from "@/data/characters/defaultProgress";
import type { ReplayData, ReplayFrame } from "@/utils/types/replay";
import type { BattleOutroResult } from "@/utils/types/battle/outro";
import type { NavigateFunction } from "react-router";
import type {
  BabidiBombDropVisual,
  BabidiEnergyProjectile,
  BabidiShieldSide,
  BabidiShieldSides,
} from "@/utils/types/character/babidi";
import type { BabidiAttackVariant } from "@/utils/types/character/babidi/attack";
import type { KartDomainApi } from "@/hooks/battle/player/characters/srGuaxinim/kartDomain/useKartDomain";
import type { EmatronFormsApi } from "@/hooks/battle/player/characters/ematron/forms/types";
import type { StrayCatApi } from "@/hooks/battle/player/characters/srGuaxinim/strayCat/types";
import type { BombKartApi } from "@/hooks/battle/player/characters/srGuaxinim/bombKart/types";
import type { LaricellAbilitiesApi } from "@/hooks/battle/player/characters/laricell/types";

type Battle = ReturnType<typeof useBattleSystem>;
type Npc = ReturnType<typeof useNpcAI>;

export type BattleSceneApi = {
  player: Player;
  npc: Npc;
  battle: Battle;
  npcStats: ReturnType<typeof useNpcSetup>["npcStats"];
  npcLevel: number;
  summons: SummonedNpc[];
  allies: SummonedNpc[];
  coffins: ReturnType<typeof useCoffinAnimation>["coffins"];
  pet: Battle["pet"];
  petSkill: Battle["petSkill"];
  /** Visual da última habilidade do pet (gato, tornado ou tsunami). */
  petSkillVisual: import("@/hooks/battle/player/pets/petSkill/types").PetSkillVisual | null;
  charProgress: CharactersProgress[CharacterId];
  missingXp: number;
  xpReward: number;
  lastRewards: unknown;
  showVictory: boolean;
  showDefeat: boolean;
  showOutro: BattleOutroResult | null;
  /** Fase em que só o NPC está em cena, antes do outro do player. */
  showNpcOutro: boolean;
  /** Alfa ou classe boss+; controla o modal e os sprites de fim de batalha. */
  hasBattleOutro: boolean;
  showHighlight: boolean;
  highlightData: ReplayData | null;
  handleCloseHighlight: () => void;
  handleCloseOutro: () => void;
  /** Fecha a fala do NPC e abre o outro do player. */
  handleCloseNpcOutro: () => void;
  handleRetry: () => void;
  handleContinue: () => void;
  navigate: NavigateFunction;
  showIntro: boolean;
  skipIntro: () => void;
  skipVictoryDelay: boolean;
  comboCount: number;
  comboRank: string;
  comboProgress: number;
  nextRank: string | null;
  charge: ReturnType<typeof useChargeEnergy>;
  defeatElapsed: number;
  victoryElapsed: number;
  bestTime: number;
  defeatProgress: number;
  grabFlipped: boolean;
  getReplayData: () => ReplayData | null;
  isRecording: boolean;
  /** Quem desenha a cena recebe aqui cada quadro gravado do replay. */
  onReplayFrameRef: RefObject<((frame: ReplayFrame) => void) | null>;
  training: boolean | undefined;
  controlsDisabled: boolean;
  /** Menu da batalha aberto: a cena congela as animações de intro/domínio. */
  battlePaused: boolean;
  showRetry: boolean;
  playerProjectile: ReturnType<
    typeof usePlayerSpecialProjectile
  >["playerProjectile"];
  killerQueen: ReturnType<typeof useSrGuaxinimKillerQueen>["killerQueen"];
  bombTargets: ReturnType<typeof useSrGuaxinimKillerQueen>["bombTargets"];
  killerQueenSprite: ReturnType<
    typeof useSrGuaxinimKillerQueen
  >["killerQueenSprite"];
  bombSprite: ReturnType<typeof useSrGuaxinimKillerQueen>["bombSprite"];
  explosionSprite: ReturnType<
    typeof useSrGuaxinimKillerQueen
  >["explosionSprite"];
  extraPunches: ReturnType<typeof useSrGuaxinimOraPunch>["punches"];
  extraPunchSprite: string;
  yvelWeapon: YvelWeapon | undefined;
  switchWeapon: () => void;
  /** Arma atual do Samuel (`undefined` para os demais personagens). */
  samuelWeapon: SamuelWeapon | undefined;
  /** true durante o golpe que faz o grimório aparecer. */
  samuelSummoning: boolean;
  /** Abre o grimório e avança a arma do Samuel, pagando stamina. */
  grimoirePress: () => void;
  /** Segundos de recarga da troca de arma. */
  grimoireRemaining: number;
  /** Unlimited Blade Works (Expansão do yvel): janela + arsenal pausado. */
  yvelBladeWorks: UnlimitedBladeWorksApi;
  /** Elementos em uso pelo mago e o seletor deles. */
  mageElements: MageElementsApi;
  /** Arremesso de arma do Yvel. */
  yvelThrow: YvelThrowApi;
  /** Chuva de armas do domínio do Yvel. */
  yvelFalling: YvelFallingWeaponsApi;
  /** Magias do kit em uso e o que elas desenham. */
  mageSpells: MageSpellsApi;
  /** Selos da Yra: opções abertas, magias e portais em cena. */
  yraSeals: YraSealsApi;
  /** Habilidades e domínio do samurion com a espada do Guts. */
  gutsSkills: GutsSkillsApi;
  /** Habilidades do samurion com o machado do Escanor e o martelo da Diane. */
  samuelWeaponSkills: SamuelWeaponSkillsApi;
  /** Domínio do samurion com o machado do Escanor. */
  escanorDomain: EscanorDomainApi;
  drikaArm?: string;
  drikaAbilities: DrikaAbilitiesApi;
  sigiloPhase?: string;
  sigiloOpen?: boolean;
  pentagramVisible?: boolean;
  selectedArmIcon?: string | null;
  openSigilo?: () => void;
  closeSigilo?: () => void;
  selectSigiloArm?: (arm: string) => void;
  convertCursedEnergy: () => void;
  blink: () => void;
  showClear: boolean;
  vastolordLaserStacks: number;
  honoredSequence: boolean;
  skipVastolordTransform: () => void;
  skipHonoredOne: () => void;
  blinkVisual:
    | import("@/hooks/battle/player/characters/natsuki/blinkAnimation/types").BlinkVisual
    | null;
  divergentFistActive: boolean;
  activateDivergentFist: () => void;
  divergentFistFrame: number | null;
  honoredOneActive: boolean;
  kokusenActive: ReturnType<typeof useKokusenAnimation>["kokusenActive"];
  kokusenFrame: ReturnType<typeof useKokusenAnimation>["kokusenFrame"];
  blackFlashActive: ReturnType<
    typeof useBlackFlashAnimation
  >["blackFlashActive"];
  blackFlashVariant: ReturnType<
    typeof useBlackFlashAnimation
  >["blackFlashVariant"];
  cameraFocus: CameraFocus;
  triggerAbilityCameraFocus: (
    characterId: CharacterId,
    abilityId: string,
  ) => boolean;
  vastolordActive: boolean;
  vastolordRemainingMs: number;
  /** Quadro da transformação do marshadow (0=screamOne … 3=transformated) ou null. */
  vastolordTransformationFrame: number | null;
  /** Cinemática da passiva "Retrocesso Temporal" (#284) em curso, ou null. */
  rewindResurrection: RewindResurrection | null;
  specialIntroActive: ReturnType<typeof useSpecialIntro>["specialIntroActive"];
  specialIntroCharacter: ReturnType<
    typeof useSpecialIntro
  >["specialIntroCharacter"];
  /** Forma do personagem no intro (o background do laser vive em vastolordForm/). */
  specialIntroForm: ReturnType<typeof useSpecialIntro>["specialIntroForm"];
  specialIntroBackgroundFile: ReturnType<
    typeof useSpecialIntro
  >["specialIntroBackgroundFile"];
  lootBags: import("@/utils/types/battle/loot").BattleLootBag[];
  lootActive: boolean;
  lootNotifications: import("@/utils/types/battle/loot").LootNotification[];
  clearLootNotifications: () => void;
  npcClass: NPCClass;
  ematronClone: ReturnType<typeof useEmatronClone>["cloneVisual"];
  hakai: boolean;
  clonePress: () => void;
  cloneRelease: () => void;
  cloneUsable: boolean;
  genkiDamaVisual: ReturnType<typeof useEmatronGenkiDama>["genkiDamaVisual"];
  genkiDamaPress: () => void;
  genkiDamaRelease: () => void;
  genkiDamaUsable: boolean;
  vastolordLaser: ReturnType<typeof useVastolordLaser>["beam"];
  vastolordLaserPress: () => void;
  vastolordLaserUsable: boolean;
  /** Feixe de Kamehameha do ematron (efeito em curso, ou null). */
  kamehameha: ReturnType<typeof useKamehameha>["effect"];
  kamehamehaPress: () => void;
  kamehamehaUsable: boolean;
  specialIntroAbility: ReturnType<
    typeof useSpecialIntro
  >["specialIntroAbility"];
  atomicHalo: ReturnType<typeof useAtomic>["halo"];
  atomicExplosion: ReturnType<typeof useAtomic>["explosion"];
  atomicCuts: ReturnType<typeof useAtomic>["cuts"];
  atomicFlash: ReturnType<typeof useAtomic>["flash"];
  atomicPress: () => void;
  atomicUsable: boolean;
  atomicRemaining: number;
  /**
   * Habilidade ativa própria do personagem (SrGuaxinim/Killer Queen,
   * Laricell/Explosão de Stacks): 20s de cooldown com CDR. Substitui o antigo
   * "special" universal, que não existe mais.
   */
  activeAbilityPress: () => void;
  /** Habilidades da Laricell (#517): botões A1–A3 + Mordida e o visual. */
  laricell: LaricellAbilitiesApi;
  /** Carrinho-bomba do SrGuaxinim. */
  bombKart: BombKartApi;
  strayCat: StrayCatApi;
  ematronForms: EmatronFormsApi;
  kartDomain: KartDomainApi;
  activeAbilityUsable: boolean;
  activeAbilityRemaining: number;
  mugetsuSweep: ReturnType<typeof useMugetsuExpansion>["mugetsuSweep"];
  domainExpansionActive: ReturnType<
    typeof useMugetsuExpansion
  >["domainExpansionActive"];
  mugetsuBlink: ReturnType<typeof useMugetsuExpansion>["mugetsuBlink"];
  disintegrating: ReturnType<typeof useMugetsuExpansion>["disintegrating"];
  domainExpansionPress: () => void;
  domainExpansionUsable: boolean;
  /** Overlay ativo do burst da Expansão (marshadow usa `domainExpansionActive`). */
  domainBurstActive: boolean;
  /**
   * Preenchimento `expansion.webp` em cena (marshadow na varredura, natsuki nos
   * 5s da Muryōkūsho).
   */
  domainBackgroundActive: boolean;
  /** Quebra do vidro: algum inimigo sobreviveu e o `expansion.webp` estilhaça. */
  domainShattering: boolean;
  granReyCeroEffect: ReturnType<typeof useGranReyCero>["effect"];
  granReyCeroPress: () => void;
  granReyCeroUsable: boolean;
  /** Esfera das habilidades do natsuki (blue/red/purple). */
  sphere: import("@/utils/types/character/natsuki").NatsukiSphere | null;
  /** Foco de câmera enquanto a blue é controlada. */
  sphereFocus:
    import("@/utils/types/character/natsuki").NatsukiSphereFocus | null;
  /** Ativo durante o Setup (shake de cast). */
  castActive: boolean;
  /** Furo no sprite do NPC quando a purple o mata (junto com `isNpcDying`). */
  purpleHole: boolean;
  bluePress: () => void;
  blueUsable: boolean;
  redPress: () => void;
  redUsable: boolean;
  /** Fusão blue+red → purple (arraste um botão de esfera sobre o outro). */
  purplePress: () => void;
  purpleUsable: boolean;
  granReyCeroRemaining: number;
  /** Bankai do marshadow ativa (multiplicador de dano no funil). */
  bankaiActive: boolean;
  /** Tempo restante da Bankai, em ms. */
  bankaiActiveRemainingMs: number;
  bankaiPress: () => void;
  bankaiUsable: boolean;
  /** Cooldown restante do botão da Bankai, em segundos. */
  bankaiRemaining: number;
  /** Projéteis de energia do ataque básico do babidi em voo. */
  babidiEnergyProjectiles: BabidiEnergyProjectile[];
  babidiMissileProjectiles: import("@/utils/types/character/babidi").BabidiMissileProjectile[];
  fishingNet: { x: number; y: number } | null;
  fishingNetPress: () => void;
  fishingNetUsable?: boolean;
  fishingNetRemaining?: number;
  /** Portal/bomba/explosão da Energia Dimensional do babidi. */
  babidiBombDrop: BabidiBombDropVisual | null;
  babidiBombDropPress: () => void;
  babidiBombDropUsable: boolean;
  babidiBombDropRemaining: number;
  /** Modo Tóxico do babidi em curso (sprite verde + veneno no básico). */
  babidiToxicFormActive: boolean;
  babidiToxicFormPress: () => void;
  babidiToxicFormUsable: boolean;
  babidiToxicFormRemaining: number;
  /** Variante de mão do sprite do ataque básico do babidi (pose do golpe atual). */
  babidiAttackVariant: BabidiAttackVariant;
  /** Nonces dos shields de bloqueio do babidi por lado (`0` = inativo). */
  babidiShieldSides: BabidiShieldSides;
  /** Encerra o shield de um lado quando ele termina o fade-out. */
  onBabidiShieldEnd: (side: BabidiShieldSide, nonce: number) => void;
  /** Retrocesso Temporal do srGuaxinim em reprodução (fundo galáctico). */
  rewinding: boolean;
  /** Easter egg de 1%: a Polícia do Tempo observa este retrocesso. */
  timePoliceVisible: boolean;
};
