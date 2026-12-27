import { useBattleMana } from "@/contexts/Battle/BattleManaContext";
import type { AbilitySlot, Props } from "./types";
import { getEnergyName } from "@/gameRules/battle/mana";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";
import { FRIENDLY_PVP_LEVEL } from "@/gameRules/battle/friendlyPvp";
import { getActiveAbility } from "@/data/characters/abilities";
import {
  getDomainExpansion,
  getDomainExpansionForm,
} from "@/data/characters/domainExpansions";
import { getSamuelDomainArt } from "@/utils/paths/characters/samurion/samuelDomainArt";
import { playerAbilityBackgroundPath, playerAbilityPath } from "@/utils/paths";
import { Fragment, useRef } from "react";
import { useAbilityShortcuts } from "@/hooks/battle/useAbilityShortcuts";
import { useAbilityFeedback } from "@/hooks/battle/useAbilityFeedback";
import { useStableCallback } from "@/hooks/useStableCallback";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import {
  getAbilityUnlockLevel,
  isAbilityUnlocked,
  isDomainExpansionUnlocked,
} from "@/gameRules/player/abilityUnlock";
import { PetSkillGroup } from "./groups/petSkill";
import { YvelGroup } from "./groups/yvel";
import { SamurionGroup } from "./groups/samurion";
import { DrikaGroup } from "./groups/drika";
import { NatsukiGroup } from "./groups/natsuki";
import { EmatronGroup } from "./groups/ematron";
import { MarshadowGroup } from "./groups/marshadow";
import { SrGuaxinimGroup } from "./groups/srGuaxinim";
import { LaricellGroup } from "./groups/laricell";
import { BabidiGroup } from "./groups/babidi";
import { MageGroup } from "./groups/mage";
import { YraGroup } from "./groups/yra";
import { DomainGroup } from "./groups/domain";

/** Grupos na ordem da barra. São funções de render: não podem usar hooks. */
const ABILITY_GROUPS = [
  PetSkillGroup,
  YvelGroup,
  SamurionGroup,
  DrikaGroup,
  NatsukiGroup,
  EmatronGroup,
  MarshadowGroup,
  SrGuaxinimGroup,
  LaricellGroup,
  BabidiGroup,
  MageGroup,
  YraGroup,
];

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

  const { player, battle, triggerAbilityCameraFocus, vastolordActive } =
    scene;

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
  const domainLocked = !isDomainExpansionUnlocked(
    player.character,
    playerLevel,
  );

  const domainConfig = getDomainExpansion(
    player.character,
    getDomainExpansionForm(vastolordActive, scene.samuelWeapon),
  );
  // O botão do SrGuaxinim usa a mesma arte que o preenchimento do domínio
  // (`expansion.webp`); ele não tem o `background.webp` de intro dos demais.
  const domainBackground =
    getSamuelDomainArt(domainConfig.kind) ??
    (domainConfig.hasBackgroundArt
      ? player.character === "srGuaxinim"
        ? playerAbilityPath(player.character, "domainExpansion", "expansion.webp")
        : playerAbilityBackgroundPath(player.character, "domainExpansion")
      : undefined);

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

  const groupProps = {
    scene,
    abilitySlotsRef,
    controlsDisabled,
    isLocked,
    battleMana,
  };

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
      {/* Chamados como função, não como componente: eles registram os atalhos
          em `abilitySlotsRef` durante o render. Como componente, o StrictMode
          renderiza cada um duas vezes sem repetir a limpeza da lista, os slots
          dobram e a tecla 4 aciona a primeira habilidade (#854). */}
      {ABILITY_GROUPS.map((renderGroup, index) => (
        <Fragment key={index}>{renderGroup(groupProps)}</Fragment>
      ))}
      {DomainGroup({
        ...groupProps,
        domainLocked,
        domainConfig,
        domainBackground,
        domainClashActive,
        onDomainClashPress,
      })}

      {/* O emote/taunt saiu daqui: é uma opção do menu flutuante de animações,
          disponível somente enquanto a batalha está montada. */}
    </div>
  );
}
