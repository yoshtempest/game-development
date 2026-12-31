import type { useBattleScene } from "@/hooks/battle/main/battleScene/useScene";

export type AbilitySlot = {
  click?: () => void;
  press?: () => void;
  release?: () => void;
  /**
   * Bloqueio completo do botão: `disabled` do componente + cooldown/gate que
   * o deixa sem uso. A barra usa isto para dar feedback no clique e no atalho
   * numérico — o atributo `disabled` nativo impede o `click`, mas o
   * `pointerdown` continua chegando no contêiner (Chromium).
   */
  disabled: boolean;
  hold: boolean;
  abilityId?: string;
  /** Nome exibido no toast quando o bloqueio não vem do registro. */
  label?: string;
  /** Segundos restantes de recarga, quando o botão tem cooldown. */
  remaining?: number;
  /** Requisito específico do bloqueio (sobrepõe o motivo genérico). */
  reason?: string;
};

type SceneSlice = Pick<
  ReturnType<typeof useBattleScene>,
  | "player"
  | "battle"
  | "triggerAbilityCameraFocus"
  | "petSkill"
  | "pet"
  | "switchWeapon"
  | "yvelWeapon"
  | "samuelWeapon"
  | "grimoirePress"
  | "grimoireRemaining"
  | "yvelBladeWorks"
  | "mageElements"
  | "yvelThrow"
  | "yvelFalling"
  | "mageSpells"
  | "yraSeals"
  | "gutsSkills"
  | "samuelWeaponSkills"
  | "drikaArm"
  | "drikaAbilities"
  | "openSigilo"
  | "sphere"
  | "bluePress"
  | "blueUsable"
  | "redPress"
  | "redUsable"
  | "purplePress"
  | "purpleUsable"
  | "activateDivergentFist"
  | "divergentFistActive"
  | "blink"
  | "convertCursedEnergy"
  | "honoredOneActive"
  | "atomicPress"
  | "atomicUsable"
  | "atomicRemaining"
  | "granReyCeroPress"
  | "granReyCeroUsable"
  | "granReyCeroRemaining"
  | "bankaiPress"
  | "bankaiUsable"
  | "bankaiRemaining"
  | "vastolordActive"
  | "vastolordLaserPress"
  | "vastolordLaserUsable"
  | "vastolordLaserStacks"
  | "activeAbilityPress"
  | "laricell"
  | "bombKart"
  | "strayCat"
  | "ematronForms"
  | "activeAbilityUsable"
  | "activeAbilityRemaining"
  | "babidiBombDropPress"
  | "babidiBombDropUsable"
  | "babidiBombDropRemaining"
  | "babidiToxicFormPress"
  | "babidiToxicFormUsable"
  | "babidiToxicFormRemaining"
  | "fishingNetPress"
  | "fishingNetUsable"
  | "fishingNetRemaining"
  | "babidiMachineGamaControl"
  | "babidiMachineGamaSelfDestruct"
  | "babidiMachineGamaThrustersPress"
  | "babidiMachineGamaLaser"
  | "domainExpansionPress"
  | "domainExpansionUsable"
  | "clonePress"
  | "cloneRelease"
  | "cloneUsable"
  | "genkiDamaPress"
  | "genkiDamaRelease"
  | "genkiDamaUsable"
  | "kamehamehaPress"
  | "kamehamehaUsable"
>;

export type Props = {
  scene: SceneSlice;
  controlsDisabled: boolean;
  isBattleNavOpen: boolean;
  isPvp: boolean;
  /** Luta amistosa: todos os botões de habilidade liberados no NV.100. */
  pvpFriendly?: boolean;
  /** Clash PvP de domínio ativo: libera só o botão de domínio para mash. */
  domainClashActive?: boolean;
  /** Clique/mash do domínio durante o clash. */
  onDomainClashPress?: () => void;
};
