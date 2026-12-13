import { useBattleMana } from "@/contexts/BattleManaContext";
import type { AbilitySlot, Props } from "./types";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";
import {
  CURSED_ENERGY_HEAL_RATIO,
  BLINK_ENERGY_COST,
  DIVERGENT_FIST_COST,
  sphereEnergyCost,
} from "@/gameRules/battle/cursedEnergy";
import {
  YVEL_WEAPON_SWITCH_MANA_COST,
  getEnergyName,
} from "@/gameRules/battle/mana";
import { SAMUEL_GRIMOIRE_STAMINA_COST } from "@/data/characters/samurion/stamina";
import { SAMUEL_WEAPON_LABELS } from "@/data/characters/samurion/grimoire";
import { getActiveAbility } from "@/data/characters/abilities";
import { getDomainExpansion } from "@/data/characters/domainExpansions";
import { getPetSkillIcon } from "@/data/characters/pets/petSkills";
import { playerAbilityBackgroundPath } from "@/utils/paths";
import { PetSkillButton } from "@/components/Game/Battle/Buttons/PetSkill";
import { WeaponSwitchButton } from "@/components/Game/Battle/Buttons/WeaponSwitch";
import { CursedEnergyButton } from "@/components/Game/Battle/Buttons/Natsuki/CursedEnergy";
import { BlinkButton } from "@/components/Game/Battle/Buttons/Natsuki/Blink";
import { DivergentFistButton } from "@/components/Game/Battle/Buttons/Natsuki/DivergentFist";
import { SphereJunction } from "@/components/Game/Battle/Buttons/Natsuki/SphereJunction";
import { EmatronCloneButton } from "@/components/Game/Battle/Buttons/Ematron/Clone";
import { EmatronKiChargeButton } from "@/components/Game/Battle/Buttons/Ematron/KiCharge";
import { EmatronGenkiDamaButton } from "@/components/Game/Battle/Buttons/Ematron/GenkiDama";
import { EmatronKamehamehaButton } from "@/components/Game/Battle/Buttons/Ematron/Kamehameha";
import { VastolordLaserButton } from "@/components/Game/Battle/Buttons/Marshadow/VastolordLaser";
import { AtomicButton } from "@/components/Game/Battle/Buttons/Marshadow/Atomic";
import { KillerQueenButton } from "@/components/Game/Battle/Buttons/SrGuaxinim/KillerQueen";
import { StackExplosionButton } from "@/components/Game/Battle/Buttons/Laricell/StackExplosion";
import { DomainExpansionButton } from "@/components/Game/Battle/Buttons/DomainExpansion";
import { GenericAbilityButton } from "@/components/Game/Battle/Buttons/GenericAbilityButton";
import { GranReyCeroButton } from "@/components/Game/Battle/Buttons/Marshadow/GranReyCero";
import { BankaiButton } from "@/components/Game/Battle/Buttons/Marshadow/Bankai";
import { useRef } from "react";
import { useAbilityShortcuts } from "@/hooks/battle/useAbilityShortcuts";
import { useAbilityFeedback } from "@/hooks/battle/useAbilityFeedback";
import { useStableCallback } from "@/hooks/useStableCallback";
import { useCharacterProgress } from "@/contexts/CharacterProgressContext";
import {
  getAbilityUnlockLevel,
  getDomainExpansionAbilityId,
  isAbilityUnlocked,
} from "@/gameRules/player/abilityUnlock";
import { BombButton } from "@/components/Game/Battle/Buttons/Babidi/Bomb";
import { NetButton } from "@/components/Game/Battle/Buttons/Babidi/Net";
import { IceWallButton } from "@/components/Game/Battle/Buttons/Laricell/IceWall";
import { ExplodingEarringsButton } from "@/components/Game/Battle/Buttons/Laricell/ExplodingEarrings";
import { SmokeBombButton } from "@/components/Game/Battle/Buttons/Laricell/SmokeBomb";
import { VampireFormButton } from "@/components/Game/Battle/Buttons/Laricell/VampireForm";
import { VampireBiteButton } from "@/components/Game/Battle/Buttons/Laricell/VampireBite";

export function BattleAbilities({
  scene,
  controlsDisabled,
  isBattleNavOpen,
  isPvp,
  domainClashActive = false,
  onDomainClashPress,
}: Props) {
  const abilitySlotsRef = useRef<AbilitySlot[]>([]);
  abilitySlotsRef.current = [];

  const {
    player,
    battle,
    triggerAbilityCameraFocus,
    petSkill,
    pet,
    switchWeapon,
    yvelWeapon,
    samuelWeapon,
    grimoirePress,
    yvelBladeWorks,
    openSigilo,
    sphere,
    bluePress,
    blueUsable,
    redPress,
    redUsable,
    purplePress,
    purpleUsable,
    activateDivergentFist,
    divergentFistActive,
    blink,
    convertCursedEnergy,
    honoredOneActive,
    atomicPress,
    atomicUsable,
    atomicRemaining,
    granReyCeroPress,
    granReyCeroUsable,
    granReyCeroRemaining,
    bankaiPress,
    bankaiUsable,
    bankaiRemaining,
    vastolordActive,
    vastolordLaserPress,
    vastolordLaserUsable,
    vastolordLaserStacks,
    activeAbilityPress,
    laricell,
    activeAbilityUsable,
    activeAbilityRemaining,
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
    domainExpansionPress,
    domainExpansionUsable,
    clonePress,
    cloneRelease,
    cloneUsable,
    kiChargePress,
    kiChargeRelease,
    kiChargeUsable,
    genkiDamaPress,
    genkiDamaRelease,
    genkiDamaUsable,
    kamehamehaPress,
    kamehamehaUsable,
  } = scene;

  const battleMana = useBattleMana();
  const { progress } = useCharacterProgress();
  const playerLevel = progress[player.character]?.level ?? 1;

  /**
   * Habilidade bloqueada por nível (issue #485) fica visível e desabilitada em
   * vez de sumir: o índice de `abilitySlotsRef` precisa casar 1:1 com os
   * `.abilityButton` renderizados para clique e atalho numérico continuarem
   * apontando para o botão certo.
   */
  function isLocked(abilityId: string): boolean {
    return !isAbilityUnlocked(player.character, abilityId, playerLevel, isPvp);
  }
  const domainLocked = isLocked(
    getDomainExpansionAbilityId(player.character) ?? "domainBurst",
  );
  const activeAbilityLocked = isLocked(
    player.character === "laricell" ? "stackExplosion" : "killerQueen",
  );

  const domainConfig = getDomainExpansion(
    player.character,
    vastolordActive ? "vastolord" : null,
  );
  const domainBackground = domainConfig.hasBackgroundArt
    ? playerAbilityBackgroundPath(player.character, "domainExpansion")
    : undefined;

  const notifyUnavailable = useAbilityFeedback();

  /**
   * Traduz o bloqueio do slot no requisito que o jogador precisa cumprir.
   * A ordem importa: nível e recarga explicam o botão antes de qualquer
   * motivo específico; custo de energia é o último recurso porque só o
   * registro de habilidades o conhece.
   */
  function getUnavailableReason(slot: AbilitySlot): string {
    const ability = slot.abilityId
      ? getActiveAbility(player.character, slot.abilityId)
      : undefined;
    const name = slot.label ?? ability?.name ?? "Esta habilidade";

    if (slot.abilityId && isLocked(slot.abilityId)) {
      const level = getAbilityUnlockLevel(player.character, slot.abilityId);
      return `${name} é desbloqueada no Nv.${level}.`;
    }

    if (slot.remaining != null && slot.remaining > 0) {
      return `${name} estará pronta em ${slot.remaining.toFixed(1)}s.`;
    }

    if (slot.reason) return slot.reason;

    if (
      slot.abilityId === "cursedEnergyConversion" &&
      battle.playerHP >= battle.playerMaxHp
    ) {
      return "Sua vida já está cheia — não há o que converter.";
    }

    if (
      slot.abilityId === "blink" &&
      ALL_PREDICATES.isNatsukiDomain(player.state)
    ) {
      return "O Blink não pode ser usado dentro da Expansão de Domínio.";
    }

    const cost = ability?.cost;
    if (cost != null && battleMana != null && battleMana.playerMana < cost) {
      const energy = getEnergyName(player.character);
      return `${name} custa ${cost} de ${energy}; você tem ${Math.floor(battleMana.playerMana)}.`;
    }

    if (controlsDisabled) {
      return `Aguarde o momento da batalha para usar ${name}.`;
    }

    return `${name} não está disponível agora.`;
  }

  /** Motivo específico das esferas vermelha/roxa (custo em % da energia). */
  function getSphereBlockedReason(
    variant: "red" | "purple",
  ): string | undefined {
    if (sphere != null) return "Já existe uma esfera em campo.";
    if (battleMana == null) return undefined;
    const cost = sphereEnergyCost(variant, battleMana.playerMaxMana);
    const label = variant === "red" ? "Esfera Vermelha" : "Esfera Roxa";
    return `${label} custa ${cost} de Energia Amaldiçoada; você tem ${Math.floor(battleMana.playerMana)}.`;
  }

  // Identidade estável: o listener de teclado não deve ser re-registrado a
  // cada render da batalha só porque o motivo lê estado que muda.
  const announceUnavailable = useStableCallback((slot: AbilitySlot) => {
    notifyUnavailable(getUnavailableReason(slot));
  });

  useAbilityShortcuts({
    abilitySlotsRef,
    controlsDisabled,
    isBattleNavOpen,
    playerMode: player.mode,
    playerCharacter: player.character,
    triggerAbilityCameraFocus,
    domainClashActive,
    onUnavailable: announceUnavailable,
  });

  return (
    <div
      className="abilityButtons"
      onClick={(e) => {
        const btn = (e.target as HTMLElement | null)?.closest(".abilityButton");
        if (!btn) return;
        const buttons = Array.from(
          e.currentTarget.querySelectorAll(".abilityButton"),
        );
        const idx = buttons.indexOf(btn);
        if (idx < 0) return;
        const slot = abilitySlotsRef.current[idx];
        if (!slot || slot.hold || slot.disabled || !slot.abilityId) return;
        triggerAbilityCameraFocus(player.character, slot.abilityId);
      }}
      onPointerDown={(e) => {
        const btn = (e.target as HTMLElement | null)?.closest(".abilityButton");
        if (!btn) return;
        const buttons = Array.from(
          e.currentTarget.querySelectorAll(".abilityButton"),
        );
        const idx = buttons.indexOf(btn);
        if (idx < 0) return;
        const slot = abilitySlotsRef.current[idx];
        if (!slot) return;
        // Botão nativo `disabled` não emite `click` (só `pointerdown` chega
        // aqui), então é neste ponto que a tentativa bloqueada vira som+toast.
        if (slot.disabled) {
          announceUnavailable(slot);
          return;
        }
        if (!slot.hold || !slot.abilityId) return;
        triggerAbilityCameraFocus(player.character, slot.abilityId);
      }}
    >
      {petSkill &&
        pet &&
        (() => {
          abilitySlotsRef.current.push({
            click: petSkill.trigger,
            disabled: controlsDisabled || !petSkill.ready,
            hold: false,
            label: petSkill.definition.skill.name,
            remaining: petSkill.remaining,
          });
          return (
            <PetSkillButton
              imageUrl={getPetSkillIcon(
                petSkill.definition,
                petSkill.nextCatId,
              )}
              skillName={petSkill.definition.skill.name}
              ready={petSkill.ready}
              remaining={petSkill.remaining}
              cooldownMs={petSkill.definition.skill.cooldownMs}
              disabled={controlsDisabled}
              onClick={petSkill.trigger}
            />
          );
        })()}

      {player.character === "yvel" &&
        (() => {
          const weaponSwitchDisabled =
            controlsDisabled ||
            isLocked("weaponSwitch") ||
            (!yvelBladeWorks.active &&
              battleMana != null &&
              battleMana.playerMana < YVEL_WEAPON_SWITCH_MANA_COST);
          abilitySlotsRef.current.push({
            click: switchWeapon,
            disabled: weaponSwitchDisabled,
            hold: false,
            abilityId: "weaponSwitch",
          });
          return (
            <WeaponSwitchButton
              weapon={yvelWeapon}
              disabled={weaponSwitchDisabled}
              onClick={switchWeapon}
            />
          );
        })()}

      {player.character === "samurion" &&
        (() => {
          const grimoireDisabled =
            controlsDisabled ||
            (battleMana != null &&
              battleMana.playerMana < SAMUEL_GRIMOIRE_STAMINA_COST);
          abilitySlotsRef.current.push({
            click: grimoirePress,
            disabled: grimoireDisabled,
            hold: false,
            abilityId: "grimoire",
          });
          return (
            <GenericAbilityButton
              characterId="samurion"
              abilityId="grimoire"
              label={
                samuelWeapon ? SAMUEL_WEAPON_LABELS[samuelWeapon] : undefined
              }
              disabled={grimoireDisabled}
              onClick={grimoirePress}
            />
          );
        })()}

      {player.character === "drika" &&
        (() => {
          abilitySlotsRef.current.push({
            click: () => openSigilo?.(),
            disabled: controlsDisabled || isLocked("sigilo"),
            hold: false,
            abilityId: "sigilo",
          });
          return (
            <button
              type="button"
              className="abilityButton"
              disabled={controlsDisabled || isLocked("sigilo")}
              onClick={() => openSigilo?.()}
            >
              Sigilo
            </button>
          );
        })()}

      {player.character === "natsuki" &&
        (() => {
          if (sphere?.variant === "purple") {
            abilitySlotsRef.current.push({
              click: purplePress,
              disabled:
                controlsDisabled || !purpleUsable || isLocked("purpleSphere"),
              hold: false,
              abilityId: "purpleSphere",
              reason: getSphereBlockedReason("purple"),
            });
          } else {
            abilitySlotsRef.current.push({
              click: bluePress,
              disabled:
                controlsDisabled || !blueUsable || isLocked("blueSphere"),
              hold: false,
              abilityId: "blueSphere",
              reason:
                sphere != null ? "Já existe uma esfera em campo." : undefined,
            });
            abilitySlotsRef.current.push({
              click: redPress,
              disabled: controlsDisabled || !redUsable || isLocked("redSphere"),
              hold: false,
              abilityId: "redSphere",
              reason: getSphereBlockedReason("red"),
            });
          }
          abilitySlotsRef.current.push({
            click: activateDivergentFist,
            disabled:
              controlsDisabled ||
              isLocked("divergentFist") ||
              (battleMana?.playerMana ?? 0) < DIVERGENT_FIST_COST,
            hold: false,
            abilityId: "divergentFist",
          });
          const blinkOrCursedDisabled = honoredOneActive
            ? controlsDisabled ||
              ALL_PREDICATES.isNatsukiDomain(player.state) ||
              (battleMana?.playerMana ?? 0) < BLINK_ENERGY_COST
            : controlsDisabled ||
              (battleMana?.playerMana ?? 0) < CURSED_ENERGY_HEAL_RATIO ||
              battle.playerHP >= battle.playerMaxHp;
          abilitySlotsRef.current.push({
            click: honoredOneActive ? blink : convertCursedEnergy,
            disabled: blinkOrCursedDisabled,
            hold: false,
            abilityId: honoredOneActive ? "blink" : "cursedEnergyConversion",
            reason:
              !honoredOneActive &&
              battle.playerHP < battle.playerMaxHp &&
              (battleMana?.playerMana ?? 0) < CURSED_ENERGY_HEAL_RATIO
                ? `A conversão precisa de ${CURSED_ENERGY_HEAL_RATIO} de Energia Amaldiçoada.`
                : undefined,
          });
          return (
            <>
              <SphereJunction
                blueActive={
                  sphere?.variant === "blue" && sphere.phase !== "dismissing"
                }
                blueDisabled={controlsDisabled || !blueUsable || isLocked("blueSphere")}
                redDisabled={controlsDisabled || !redUsable || isLocked("redSphere")}
                purpleActive={sphere?.variant === "purple"}
                purpleDisabled={controlsDisabled || !purpleUsable || isLocked("purpleSphere")}
                onBlue={bluePress}
                onRed={redPress}
                onPurple={purplePress}
              />
              <DivergentFistButton
                energy={battleMana?.playerMana ?? 0}
                active={divergentFistActive}
                disabled={
                  controlsDisabled ||
                  isLocked("divergentFist") ||
                  (battleMana?.playerMana ?? 0) < DIVERGENT_FIST_COST
                }
                onClick={activateDivergentFist}
              />
              {honoredOneActive ? (
                <BlinkButton
                  disabled={
                    controlsDisabled ||
                    ALL_PREDICATES.isNatsukiDomain(player.state) ||
                    (battleMana?.playerMana ?? 0) < BLINK_ENERGY_COST
                  }
                  onClick={blink}
                />
              ) : (
                <CursedEnergyButton
                  energy={battleMana?.playerMana ?? 0}
                  energyMax={battleMana?.playerMaxMana ?? 100}
                  disabled={
                    controlsDisabled ||
                    (battleMana?.playerMana ?? 0) < CURSED_ENERGY_HEAL_RATIO ||
                    battle.playerHP >= battle.playerMaxHp
                  }
                  onClick={convertCursedEnergy}
                />
              )}
            </>
          );
        })()}

      {player.character === "ematron" &&
        (() => {
          abilitySlotsRef.current.push({
            press: clonePress,
            release: cloneRelease,
            disabled: controlsDisabled || !cloneUsable || isLocked("clone"),
            hold: true,
            abilityId: "clone",
          });
          abilitySlotsRef.current.push({
            press: kiChargePress,
            release: kiChargeRelease,
            disabled: controlsDisabled || !kiChargeUsable || isLocked("kiCharge"),
            hold: true,
            abilityId: "kiCharge",
          });
          abilitySlotsRef.current.push({
            press: genkiDamaPress,
            release: genkiDamaRelease,
            disabled: controlsDisabled || !genkiDamaUsable || isLocked("genkiDama"),
            hold: true,
            abilityId: "genkiDama",
          });
          abilitySlotsRef.current.push({
            click: kamehamehaPress,
            disabled: controlsDisabled || !kamehamehaUsable || isLocked("kamehameha"),
            hold: false,
            abilityId: "kamehameha",
          });
          return (
            <>
              <EmatronCloneButton
                energy={battleMana?.playerMana ?? 0}
                disabled={controlsDisabled || !cloneUsable || isLocked("clone")}
                onPress={clonePress}
                onRelease={cloneRelease}
              />
              <EmatronKiChargeButton
                energy={battleMana?.playerMana ?? 0}
                energyMax={battleMana?.playerMaxMana ?? 100}
                disabled={controlsDisabled || !kiChargeUsable || isLocked("kiCharge")}
                onPress={kiChargePress}
                onRelease={kiChargeRelease}
              />
              <EmatronGenkiDamaButton
                energy={battleMana?.playerMana ?? 0}
                disabled={controlsDisabled || !genkiDamaUsable || isLocked("genkiDama")}
                onPress={genkiDamaPress}
                onRelease={genkiDamaRelease}
              />
              <EmatronKamehamehaButton
                disabled={controlsDisabled || !kamehamehaUsable || isLocked("kamehameha")}
                onClick={kamehamehaPress}
              />
            </>
          );
        })()}

      {player.character === "marshadow" &&
        (() => {
          if (!vastolordActive) {
            abilitySlotsRef.current.push({
              click: atomicPress,
              disabled:
                controlsDisabled || isLocked("iAmAtomic") || !atomicUsable,
              hold: false,
              abilityId: "iAmAtomic",
              remaining: atomicRemaining,
            });
            abilitySlotsRef.current.push({
              click: granReyCeroPress,
              disabled:
                controlsDisabled ||
                isLocked("granReyCero") ||
                !granReyCeroUsable,
              hold: false,
              abilityId: "granReyCero",
              remaining: granReyCeroRemaining,
            });
            abilitySlotsRef.current.push({
              click: bankaiPress,
              disabled: controlsDisabled || !bankaiUsable,
              hold: false,
              abilityId: "bankai",
              remaining: bankaiRemaining,
            });
          } else {
            abilitySlotsRef.current.push({
              click: vastolordLaserPress,
              disabled: !vastolordLaserUsable,
              hold: false,
              abilityId: "vastolordLaser",
              reason:
                vastolordLaserStacks <= 0
                  ? "O Laser Vastolord está sem cargas — derrote um inimigo na forma para ganhar +1."
                  : undefined,
            });
          }
          return !vastolordActive ? (
            <>
              <AtomicButton
                ready={atomicUsable}
                remaining={atomicRemaining}
                disabled={controlsDisabled || isLocked("iAmAtomic")}
                onClick={atomicPress}
              />
              <GranReyCeroButton
                ready={granReyCeroUsable}
                remaining={granReyCeroRemaining}
                disabled={controlsDisabled || isLocked("granReyCero")}
                onClick={granReyCeroPress}
              />
              <BankaiButton
                ready={bankaiUsable}
                remaining={bankaiRemaining}
                disabled={controlsDisabled}
                onClick={bankaiPress}
              />
            </>
          ) : (
            <VastolordLaserButton
              charges={vastolordLaserStacks}
              disabled={!vastolordLaserUsable}
              onClick={vastolordLaserPress}
            />
          );
        })()}

      {player.character === "srGuaxinim" &&
        (() => {
          abilitySlotsRef.current.push({
            click: activeAbilityPress,
            disabled:
              controlsDisabled || activeAbilityLocked || !activeAbilityUsable,
            hold: false,
            abilityId: "killerQueen",
            remaining: activeAbilityRemaining,
          });
          return (
            <KillerQueenButton
              ready={activeAbilityUsable}
              remaining={activeAbilityRemaining}
              disabled={controlsDisabled || activeAbilityLocked}
              onClick={activeAbilityPress}
            />
          );
        })()}

      {player.character === "laricell" &&
        (() => {
          // Cada habilidade tem o próprio relógio em `laricell.*.remaining`; o
          // de `activeAbility` é só da Explosão de Stacks e usá-lo nos demais
          // botões faria a Parede herdar o cooldown da explosão (e vice-versa).
          const vampireActive = laricell.visual.vampireActive;
          const normalButtons = [
            { abilityId: "iceWall", state: laricell.iceWall },
            { abilityId: "explodingEarrings", state: laricell.earrings },
            { abilityId: "smokeBomb", state: laricell.smokeBomb },
            { abilityId: "vampireForm", state: laricell.vampireForm },
          ];

          abilitySlotsRef.current.push({
            click: activeAbilityPress,
            disabled:
              controlsDisabled || activeAbilityLocked || !activeAbilityUsable,
            hold: false,
            abilityId: "stackExplosion",
            remaining: activeAbilityRemaining,
          });

          if (vampireActive) {
            // A Mordida substitui A1–A3 enquanto a forma dura (issue #517).
            abilitySlotsRef.current.push({
              click: laricell.bite.press,
              disabled: controlsDisabled || !laricell.bite.usable,
              hold: false,
              abilityId: "vampireBite",
              remaining: laricell.bite.remaining,
            });
          } else {
            for (const button of normalButtons) {
              abilitySlotsRef.current.push({
                click: button.state.press,
                disabled:
                  controlsDisabled ||
                  isLocked(button.abilityId) ||
                  !button.state.usable,
                hold: false,
                abilityId: button.abilityId,
                remaining: button.state.remaining,
              });
            }
          }

          return (
            <>
              <StackExplosionButton
                ready={activeAbilityUsable}
                remaining={activeAbilityRemaining}
                disabled={controlsDisabled || activeAbilityLocked}
                onClick={activeAbilityPress}
              />
              {vampireActive ? (
                <VampireBiteButton
                  ready={laricell.bite.remaining <= 0}
                  remaining={laricell.bite.remaining}
                  disabled={controlsDisabled || !laricell.bite.usable}
                  onClick={laricell.bite.press}
                />
              ) : (
                <>
                  <IceWallButton
                    ready={laricell.iceWall.remaining <= 0}
                    remaining={laricell.iceWall.remaining}
                    disabled={
                      controlsDisabled ||
                      isLocked("iceWall") ||
                      !laricell.iceWall.usable
                    }
                    onClick={laricell.iceWall.press}
                  />
                  <ExplodingEarringsButton
                    ready={laricell.earrings.remaining <= 0}
                    remaining={laricell.earrings.remaining}
                    disabled={
                      controlsDisabled ||
                      isLocked("explodingEarrings") ||
                      !laricell.earrings.usable
                    }
                    onClick={laricell.earrings.press}
                  />
                  <SmokeBombButton
                    ready={laricell.smokeBomb.remaining <= 0}
                    remaining={laricell.smokeBomb.remaining}
                    disabled={
                      controlsDisabled ||
                      isLocked("smokeBomb") ||
                      !laricell.smokeBomb.usable
                    }
                    onClick={laricell.smokeBomb.press}
                  />
                  <VampireFormButton
                    ready={laricell.vampireForm.remaining <= 0}
                    remaining={laricell.vampireForm.remaining}
                    disabled={
                      controlsDisabled ||
                      isLocked("vampireForm") ||
                      !laricell.vampireForm.usable
                    }
                    onClick={laricell.vampireForm.press}
                  />
                </>
              )}
            </>
          );
        })()}

      {player.character === "babidi" &&
        (() => {
          abilitySlotsRef.current.push({
            click: babidiBombDropPress,
            disabled:
              controlsDisabled ||
              !babidiBombDropUsable ||
              isLocked("dimensionalPortal"),
            hold: false,
            abilityId: "dimensionalPortal",
            remaining: babidiBombDropRemaining,
          });
          abilitySlotsRef.current.push({
            click: fishingNetPress,
            disabled:
              controlsDisabled || !fishingNetUsable || isLocked("fishingNet"),
            hold: false,
            abilityId: "fishingNet",
            remaining: fishingNetRemaining,
          });
          abilitySlotsRef.current.push({
            click: babidiToxicFormPress,
            disabled: controlsDisabled || !babidiToxicFormUsable,
            hold: false,
            abilityId: "toxicForm",
            remaining: babidiToxicFormRemaining,
          });
          return (
            <>
              <BombButton
                ready={babidiBombDropUsable}
                remaining={babidiBombDropRemaining}
                disabled={controlsDisabled || !babidiBombDropUsable || isLocked("dimensionalPortal")}
                onClick={babidiBombDropPress}
              />
              <NetButton
                ready={fishingNetUsable}
                remaining={fishingNetRemaining}
                disabled={controlsDisabled || !fishingNetUsable || isLocked("fishingNet")}
                onClick={fishingNetPress}
              />
              <GenericAbilityButton
                characterId="babidi"
                abilityId="toxicForm"
                accent="#6cff3a"
                ready={babidiToxicFormUsable}
                remaining={babidiToxicFormRemaining}
                disabled={controlsDisabled || !babidiToxicFormUsable}
                onClick={babidiToxicFormPress}
              />
              {babidiMachineGamaControl &&
                (() => {
                  // O botão do Machine Gama é sempre usável, mas ocupa lugar na
                  // barra: sem slot aqui os índices seguintes (domínio) passam
                  // a apontar para o botão errado no clique e no atalho.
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
                      ready={true}
                      disabled={false}
                      onClick={babidiMachineGamaSelfDestruct}
                    />
                  );
                })()}
            </>
          );
        })()}

      {/* Botão único: a variante da Forma Vastolord substitui o domínio base,
          não convive com ele. O gate de nível vem do mesmo registro usado pelo
          atalho e pelo menu de Status. */}
      {(() => {
        const clashPress = onDomainClashPress ?? domainExpansionPress;
        const click = domainClashActive ? clashPress : domainExpansionPress;
        const disabled = domainClashActive
          ? false
          : controlsDisabled || domainLocked;
        abilitySlotsRef.current.push({
          click,
          disabled,
          hold: false,
          abilityId:
            domainConfig.kind === "mugetsu" ? "domainExpansion" : "domainBurst",
        });
        return (
          <DomainExpansionButton
            name={domainConfig.name}
            description={domainConfig.description}
            accent={domainConfig.accent}
            background={domainBackground}
            ready={domainExpansionUsable || domainClashActive}
            disabled={disabled}
            onClick={click}
          />
        );
      })()}

      {/* O emote/taunt saiu daqui: é uma opção do menu flutuante de animações,
          disponível somente enquanto a batalha está montada. */}
    </div>
  );
}
