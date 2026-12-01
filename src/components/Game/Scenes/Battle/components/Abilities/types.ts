import type { useBattleScene } from "@/hooks/battle/main/battleScene/useScene";

export type AbilitySlot = {
  click?: () => void;
  press?: () => void;
  release?: () => void;
  disabled: boolean;
  hold: boolean;
  abilityId?: string;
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
  | "yvelBladeWorks"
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
  | "domainExpansionPress"
  | "domainExpansionUsable"
  | "clonePress"
  | "cloneRelease"
  | "cloneUsable"
  | "kiChargePress"
  | "kiChargeRelease"
  | "kiChargeUsable"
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
  /** Clash PvP de domínio ativo: libera só o botão de domínio para mash. */
  domainClashActive?: boolean;
  /** Clique/mash do domínio durante o clash. */
  onDomainClashPress?: () => void;
};
