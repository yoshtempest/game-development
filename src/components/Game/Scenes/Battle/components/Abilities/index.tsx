import { useBattleMana } from "@/contexts/Battle/BattleManaContext";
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
import { FRIENDLY_PVP_LEVEL } from "@/gameRules/battle/friendlyPvp";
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
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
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
  pvpFriendly = false,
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
  // No x1 normal o nível continua valendo para os botões; na luta amistosa
  // todos os jogadores são tratados como NV.100, então nada fica escondido.
  const playerLevel = pvpFriendly
    ? FRIENDLY_PVP_LEVEL
    : (progress[player.character]?.level ?? 1);

  /**
   * Habilidade bloqueada por nível não aparece na barra: o botão e o slot
   * andam sempre juntos, então esconder um mantém o índice de
   * `abilitySlotsRef` casando 1:1 com os `.abilityButton` renderizados.
   * PvP não ignora o nível aqui — a regra é: sem nível, não exibe.
   */
  function isLocked(abilityId: string): boolean {
    // O x1 normal continua escondendo habilidade acima do nível do jogador;
    // na luta amistosa o `playerLevel` já é 100, então tudo aparece.
    return !isAbilityUnlocked(player.character, abilityId, playerLevel, false);
  }
  const domainLocked = isLocked(
    getDomainExpansionAbilityId(player.character) ?? "domainBurst",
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
          // Bloqueada por nível some da barra — botão e slot juntos.
          if (isLocked("weaponSwitch")) return null;
          const weaponSwitchDisabled =
            controlsDisabled ||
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
          if (isLocked("grimoire")) return null;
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
          if (isLocked("sigilo")) return null;
          abilitySlotsRef.current.push({
            click: () => openSigilo?.(),
            disabled: controlsDisabled,
            hold: false,
            abilityId: "sigilo",
          });
          return (
            <button
              type="button"
              className="abilityButton"
              disabled={controlsDisabled}
              onClick={() => openSigilo?.()}
            >
              Sigilo
            </button>
          );
        })()}

      {player.character === "natsuki" &&
        (() => {
          // As três esferas nascem no mesmo marco de nível; exigir as três
          // evita uma SphereJunction pela metade (o gesto de fusão precisa dos
          // dois botões para arrastar um sobre o outro).
          const spheresUnlocked =
            !isLocked("blueSphere") &&
            !isLocked("redSphere") &&
            !isLocked("purpleSphere");

          if (spheresUnlocked) {
            if (sphere?.variant === "purple") {
              abilitySlotsRef.current.push({
                click: purplePress,
                disabled: controlsDisabled || !purpleUsable,
                hold: false,
                abilityId: "purpleSphere",
                reason: getSphereBlockedReason("purple"),
              });
            } else {
              abilitySlotsRef.current.push({
                click: bluePress,
                disabled: controlsDisabled || !blueUsable,
                hold: false,
                abilityId: "blueSphere",
                reason:
                  sphere != null ? "Já existe uma esfera em campo." : undefined,
              });
              abilitySlotsRef.current.push({
                click: redPress,
                disabled: controlsDisabled || !redUsable,
                hold: false,
                abilityId: "redSphere",
                reason: getSphereBlockedReason("red"),
              });
            }
          }

          const divergentFistUnlocked = !isLocked("divergentFist");
          if (divergentFistUnlocked) {
            abilitySlotsRef.current.push({
              click: activateDivergentFist,
              disabled:
                controlsDisabled ||
                (battleMana?.playerMana ?? 0) < DIVERGENT_FIST_COST,
              hold: false,
              abilityId: "divergentFist",
            });
          }

          const switchAbilityId = honoredOneActive
            ? "blink"
            : "cursedEnergyConversion";
          const switchAbilityUnlocked = !isLocked(switchAbilityId);
          const blinkOrCursedDisabled = honoredOneActive
            ? controlsDisabled ||
              ALL_PREDICATES.isNatsukiDomain(player.state) ||
              (battleMana?.playerMana ?? 0) < BLINK_ENERGY_COST
            : controlsDisabled ||
              (battleMana?.playerMana ?? 0) < CURSED_ENERGY_HEAL_RATIO ||
              battle.playerHP >= battle.playerMaxHp;
          if (switchAbilityUnlocked) {
            abilitySlotsRef.current.push({
              click: honoredOneActive ? blink : convertCursedEnergy,
              disabled: blinkOrCursedDisabled,
              hold: false,
              abilityId: switchAbilityId,
              reason:
                !honoredOneActive &&
                battle.playerHP < battle.playerMaxHp &&
                (battleMana?.playerMana ?? 0) < CURSED_ENERGY_HEAL_RATIO
                  ? `A conversão precisa de ${CURSED_ENERGY_HEAL_RATIO} de Energia Amaldiçoada.`
                  : undefined,
            });
          }

          return (
            <>
              {spheresUnlocked && (
                <SphereJunction
                  blueActive={
                    sphere?.variant === "blue" && sphere.phase !== "dismissing"
                  }
                  blueDisabled={controlsDisabled || !blueUsable}
                  redDisabled={controlsDisabled || !redUsable}
                  purpleActive={sphere?.variant === "purple"}
                  purpleDisabled={controlsDisabled || !purpleUsable}
                  onBlue={bluePress}
                  onRed={redPress}
                  onPurple={purplePress}
                />
              )}
              {divergentFistUnlocked && (
                <DivergentFistButton
                  energy={battleMana?.playerMana ?? 0}
                  active={divergentFistActive}
                  disabled={
                    controlsDisabled ||
                    (battleMana?.playerMana ?? 0) < DIVERGENT_FIST_COST
                  }
                  onClick={activateDivergentFist}
                />
              )}
              {switchAbilityUnlocked &&
                (honoredOneActive ? (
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
                ))}
            </>
          );
        })()}

      {player.character === "ematron" &&
        (() => {
          const cloneUnlocked = !isLocked("clone");
          const kiChargeUnlocked = !isLocked("kiCharge");
          const genkiDamaUnlocked = !isLocked("genkiDama");
          const kamehamehaUnlocked = !isLocked("kamehameha");

          if (cloneUnlocked) {
            abilitySlotsRef.current.push({
              press: clonePress,
              release: cloneRelease,
              disabled: controlsDisabled || !cloneUsable,
              hold: true,
              abilityId: "clone",
            });
          }
          if (kiChargeUnlocked) {
            abilitySlotsRef.current.push({
              press: kiChargePress,
              release: kiChargeRelease,
              disabled: controlsDisabled || !kiChargeUsable,
              hold: true,
              abilityId: "kiCharge",
            });
          }
          if (genkiDamaUnlocked) {
            abilitySlotsRef.current.push({
              press: genkiDamaPress,
              release: genkiDamaRelease,
              disabled: controlsDisabled || !genkiDamaUsable,
              hold: true,
              abilityId: "genkiDama",
            });
          }
          if (kamehamehaUnlocked) {
            abilitySlotsRef.current.push({
              click: kamehamehaPress,
              disabled: controlsDisabled || !kamehamehaUsable,
              hold: false,
              abilityId: "kamehameha",
            });
          }

          return (
            <>
              {cloneUnlocked && (
                <EmatronCloneButton
                  energy={battleMana?.playerMana ?? 0}
                  disabled={controlsDisabled || !cloneUsable}
                  onPress={clonePress}
                  onRelease={cloneRelease}
                />
              )}
              {kiChargeUnlocked && (
                <EmatronKiChargeButton
                  energy={battleMana?.playerMana ?? 0}
                  energyMax={battleMana?.playerMaxMana ?? 100}
                  disabled={controlsDisabled || !kiChargeUsable}
                  onPress={kiChargePress}
                  onRelease={kiChargeRelease}
                />
              )}
              {genkiDamaUnlocked && (
                <EmatronGenkiDamaButton
                  energy={battleMana?.playerMana ?? 0}
                  disabled={controlsDisabled || !genkiDamaUsable}
                  onPress={genkiDamaPress}
                  onRelease={genkiDamaRelease}
                />
              )}
              {kamehamehaUnlocked && (
                <EmatronKamehamehaButton
                  disabled={controlsDisabled || !kamehamehaUsable}
                  onClick={kamehamehaPress}
                />
              )}
            </>
          );
        })()}

      {player.character === "marshadow" &&
        (() => {
          if (vastolordActive) {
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
            return (
              <VastolordLaserButton
                charges={vastolordLaserStacks}
                disabled={!vastolordLaserUsable}
                onClick={vastolordLaserPress}
              />
            );
          }

          const atomicUnlocked = !isLocked("iAmAtomic");
          const granReyCeroUnlocked = !isLocked("granReyCero");
          const bankaiUnlocked = !isLocked("bankai");

          if (atomicUnlocked) {
            abilitySlotsRef.current.push({
              click: atomicPress,
              disabled: controlsDisabled || !atomicUsable,
              hold: false,
              abilityId: "iAmAtomic",
              remaining: atomicRemaining,
            });
          }
          if (granReyCeroUnlocked) {
            abilitySlotsRef.current.push({
              click: granReyCeroPress,
              disabled: controlsDisabled || !granReyCeroUsable,
              hold: false,
              abilityId: "granReyCero",
              remaining: granReyCeroRemaining,
            });
          }
          if (bankaiUnlocked) {
            abilitySlotsRef.current.push({
              click: bankaiPress,
              disabled: controlsDisabled || !bankaiUsable,
              hold: false,
              abilityId: "bankai",
              remaining: bankaiRemaining,
            });
          }

          return (
            <>
              {atomicUnlocked && (
                <AtomicButton
                  ready={atomicUsable}
                  remaining={atomicRemaining}
                  disabled={controlsDisabled}
                  onClick={atomicPress}
                />
              )}
              {granReyCeroUnlocked && (
                <GranReyCeroButton
                  ready={granReyCeroUsable}
                  remaining={granReyCeroRemaining}
                  disabled={controlsDisabled}
                  onClick={granReyCeroPress}
                />
              )}
              {bankaiUnlocked && (
                <BankaiButton
                  ready={bankaiUsable}
                  remaining={bankaiRemaining}
                  disabled={controlsDisabled}
                  onClick={bankaiPress}
                />
              )}
            </>
          );
        })()}

      {player.character === "srGuaxinim" &&
        (() => {
          if (isLocked("killerQueen")) return null;
          abilitySlotsRef.current.push({
            click: activeAbilityPress,
            disabled: controlsDisabled || !activeAbilityUsable,
            hold: false,
            abilityId: "killerQueen",
            remaining: activeAbilityRemaining,
          });
          return (
            <KillerQueenButton
              ready={activeAbilityUsable}
              remaining={activeAbilityRemaining}
              disabled={controlsDisabled}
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
          const stackExplosionUnlocked = !isLocked("stackExplosion");
          const vampireBiteUnlocked = !isLocked("vampireBite");
          const normalButtons = [
            { abilityId: "iceWall", state: laricell.iceWall },
            { abilityId: "explodingEarrings", state: laricell.earrings },
            { abilityId: "smokeBomb", state: laricell.smokeBomb },
            { abilityId: "vampireForm", state: laricell.vampireForm },
          ].filter((button) => !isLocked(button.abilityId));

          if (stackExplosionUnlocked) {
            abilitySlotsRef.current.push({
              click: activeAbilityPress,
              disabled: controlsDisabled || !activeAbilityUsable,
              hold: false,
              abilityId: "stackExplosion",
              remaining: activeAbilityRemaining,
            });
          }

          if (vampireActive) {
            // A Mordida substitui A1–A3 enquanto a forma dura (issue #517).
            if (vampireBiteUnlocked) {
              abilitySlotsRef.current.push({
                click: laricell.bite.press,
                disabled: controlsDisabled || !laricell.bite.usable,
                hold: false,
                abilityId: "vampireBite",
                remaining: laricell.bite.remaining,
              });
            }
          } else {
            for (const button of normalButtons) {
              abilitySlotsRef.current.push({
                click: button.state.press,
                disabled: controlsDisabled || !button.state.usable,
                hold: false,
                abilityId: button.abilityId,
                remaining: button.state.remaining,
              });
            }
          }

          return (
            <>
              {stackExplosionUnlocked && (
                <StackExplosionButton
                  ready={activeAbilityUsable}
                  remaining={activeAbilityRemaining}
                  disabled={controlsDisabled}
                  onClick={activeAbilityPress}
                />
              )}
              {vampireActive ? (
                vampireBiteUnlocked && (
                  <VampireBiteButton
                    ready={laricell.bite.remaining <= 0}
                    remaining={laricell.bite.remaining}
                    disabled={controlsDisabled || !laricell.bite.usable}
                    onClick={laricell.bite.press}
                  />
                )
              ) : (
                <>
                  {!isLocked("iceWall") && (
                    <IceWallButton
                      ready={laricell.iceWall.remaining <= 0}
                      remaining={laricell.iceWall.remaining}
                      disabled={controlsDisabled || !laricell.iceWall.usable}
                      onClick={laricell.iceWall.press}
                    />
                  )}
                  {!isLocked("explodingEarrings") && (
                    <ExplodingEarringsButton
                      ready={laricell.earrings.remaining <= 0}
                      remaining={laricell.earrings.remaining}
                      disabled={controlsDisabled || !laricell.earrings.usable}
                      onClick={laricell.earrings.press}
                    />
                  )}
                  {!isLocked("smokeBomb") && (
                    <SmokeBombButton
                      ready={laricell.smokeBomb.remaining <= 0}
                      remaining={laricell.smokeBomb.remaining}
                      disabled={controlsDisabled || !laricell.smokeBomb.usable}
                      onClick={laricell.smokeBomb.press}
                    />
                  )}
                  {!isLocked("vampireForm") && (
                    <VampireFormButton
                      ready={laricell.vampireForm.remaining <= 0}
                      remaining={laricell.vampireForm.remaining}
                      disabled={controlsDisabled || !laricell.vampireForm.usable}
                      onClick={laricell.vampireForm.press}
                    />
                  )}
                </>
              )}
            </>
          );
        })()}

      {player.character === "babidi" &&
        (() => {
          const bombUnlocked = !isLocked("dimensionalPortal");
          const netUnlocked = !isLocked("fishingNet");
          const toxicFormUnlocked = !isLocked("toxicForm");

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
                  // O botão do Machine Gama é sempre usável (a própria condição
                  // é o gate), mas ocupa lugar na barra: sem slot aqui os
                  // índices seguintes (domínio) passam a apontar para o botão
                  // errado no clique e no atalho.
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
          atalho e pelo menu de Status; bloqueado, o botão não aparece. */}
      {!domainLocked &&
        (() => {
          const clashPress = onDomainClashPress ?? domainExpansionPress;
          const click = domainClashActive ? clashPress : domainExpansionPress;
          const disabled = domainClashActive ? false : controlsDisabled;
          abilitySlotsRef.current.push({
            click,
            disabled,
            hold: false,
            abilityId:
              domainConfig.kind === "mugetsu"
                ? "domainExpansion"
                : "domainBurst",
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
