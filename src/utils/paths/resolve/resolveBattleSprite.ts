import { STATE_FOLDER } from "@/data/sprites/sprites";
import { ALL_PREDICATES, stateData } from "@/gameRules/battle/playerStates";
import {
  ATOMIC_SPRITES,
  NATSUKI_ATTACK_SPRITES,
  MARSHADOW_ATTACK_SPRITES,
} from "@/utils/paths/player/constants";
import { ATTACK_FOLDER_ALT } from "@/utils/paths/player/constants";
import { CHARACTER_STATE_FOLDER_ALT } from "@/utils/paths/player/constants";
import { DOMAIN_EXPANSION_SPRITES } from "@/utils/paths/player/constants";
import { GRAN_REY_CERO_SPRITES } from "@/utils/paths/player/constants";
import {
  EMATRON_HABILITIES_SPRITES,
  EMATRON_ATTACK_SPRITES,
} from "@/utils/paths/player/constants";
import { MARSHADOW_VASTOLORD_SPRITES } from "@/utils/paths/player/constants";
import { NATSUKI_SPHERE_SETUP_SPRITES } from "@/utils/paths/player/constants";
import { playerPath } from "@/utils/paths/player/playerPath";
import {
  playerPathMarshadowHabilities,
  playerPathSrGuaxinimHabilities,
  playerPathNatsukiHabilities,
  playerPathEmatronHabilities,
} from "@/utils/paths/index";
import type { MarshadowBattleForm } from "@/utils/paths/characters/marshadow/types";
import type { BabidiAttackVariant } from "@/utils/types/character/babidi/attack";
import { getBabidiAttackMode } from "@/utils/character/babidiAttackMode";

export function resolveBattleSprite(
  character: string,
  state: PlayerState,
  weapon?: string,
  form?: MarshadowBattleForm,
  babidiAttackVariant?: BabidiAttackVariant,
  sigiloPhase?: string,
): string {
  if (character === "drika" && sigiloPhase === "biting") {
    return playerPath("/drika/inFight/habilities/sigilo/bitingFinger.webp");
  }
  if (character === "drika" && sigiloPhase === "risking") {
    return playerPath("/drika/inFight/habilities/sigilo/riskingGround.webp");
  }
  if (character === "drika" && sigiloPhase === "getting") {
    return playerPath("/drika/inFight/habilities/sigilo/getArm.webp");
  }
  if (character === "babidi" && state === "babidiPortalAttack") {
    return playerPath("/babidi/inFight/habilities/portals/upAttack.webp");
  }
  if (
    character === "babidi" &&
    (state === "preAbility" || state === "ability")
  ) {
    return playerPath("/babidi/inFight/habilities/fishingNet/pointing.webp");
  }
  if (character === "srGuaxinim" && ALL_PREDICATES.isAbilityTrigger(state)) {
    return playerPathSrGuaxinimHabilities(`/bitesTheDust/srGuaxinimSeeing.webp`);
  }
  if (state === "mostHonored" && character === "natsuki") {
    return playerPath(`/natsuki/inFight/mostHonored.webp`);
  }
  // Esferas do natsuki (blue/red): a sequência de Setup vive em
  // `inFight/habilities/Setup/` (one/two/three), fora do `STATE_FOLDER`.
  if (character === "natsuki") {
    // A fusão das esferas (purple) tem sprite próprio: `habilities/purple/
    // junction.webp` — não é um dos frames do Setup (one/two/three).
    if (state === "purpleJunction") {
      return playerPathNatsukiHabilities(`/purple/junction.webp`);
    }
    // Expansão de Domínio (Muryōkūsho): a pose `rioiki.webp` acompanha o domínio
    // inteiro (5s) e não é um frame do Setup.
    if (state === "rioiki") {
      return playerPathNatsukiHabilities(`/domainExpansion/rioiki.webp`);
    }
    // Cura (Conversão de Energia): `heal.webp` para cura fraca e `heal2.webp`
    // para cura >= 5% da vida máxima. As duas poses vivem em `habilities/heal/`.
    if (state === "heal" || state === "heal2") {
      return playerPathNatsukiHabilities(`/heal/${state}.webp`);
    }
    const sphereSprite = stateData(NATSUKI_SPHERE_SETUP_SPRITES, state);
    if (sphereSprite) {
      return playerPathNatsukiHabilities(`/Setup/${sphereSprite}.webp`);
    }

    const attackSprite = stateData(NATSUKI_ATTACK_SPRITES, state);

    if (attackSprite) {
      return playerPath(`/natsuki/inFight/attacks/${attackSprite}.webp`);
    }
  }
  // Genki Dama do ematron: a fase de subida usa o sprite `falling.webp` (não
  // existe `genkiDamaRising.webp`). O sprite está em `inFight/jump/`, não
  // em `inFight/movement/jump/`.
  if (state === "genkiDamaRising" && character === "ematron") {
    return playerPath(`/ematron/inFight/jump/falling.webp`);
  }
  // Habilidades do ematron: os sprites ficam em `inFight/habilities/<ability>/`.
  if (character === "ematron") {
    const abilitySprite = stateData(EMATRON_HABILITIES_SPRITES, state);

    if (abilitySprite) {
      return playerPathEmatronHabilities(`/${abilitySprite}.webp`);
    }

    const attackSprite = stateData(EMATRON_ATTACK_SPRITES, state);

    if (attackSprite) {
      return playerPath(`/ematron/inFight/attacks/${attackSprite}.webp`);
    }
  }

  if (character === "marshadow") {
    const attackSprite = stateData(MARSHADOW_ATTACK_SPRITES, state);

    if (attackSprite) {
      return playerPath(
        `/marshadow/inFight/default/attacks/${attackSprite}.webp`,
      );
    }
  }
  // Babidi não tem `blocked.webp`: o bloqueio dele é o overlay `shield.webp`
  // (renderizado pelo `PlayerBattle`). O corpo fica parado no idle enquanto o
  // shield cobre o lado atacado — sem isso a imagem cairia em 404.
  if (state === "blocked" && character === "babidi") {
    return playerPath(`/babidi/inFight/${getBabidiAttackMode()}/idle/idle.webp`);
  }
  // Habilidades do marshadow: os sprites da sequência ficam em pastas próprias
  // (`habilities/atomic/`, `habilities/domainExpansion/`,
  // `habilities/granReyCero/`) — não existe `default/preparingAtomic.webp` nem
  // `default/preMugetsu.webp`.
  if (character === "marshadow") {
    const spriteMappings = [
      {
        sprites: ATOMIC_SPRITES,
        folder: "atomic",
      },
      {
        sprites: DOMAIN_EXPANSION_SPRITES,
        folder: "domainExpansion",
      },
      {
        sprites: GRAN_REY_CERO_SPRITES,
        folder: "granReyCero",
      },
    ] as const;

    for (const { sprites, folder } of spriteMappings) {
      const sprite = stateData(sprites, state);

      if (sprite) {
        return playerPathMarshadowHabilities(`/${folder}/${sprite}.webp`);
      }
    }
  }
  // Forma Vastolord do marshadow: a partir da transformação, TODOS os sprites
  // vêm da pasta `vastolordForm/` — nenhum estado volta ao `default/`.
  if (character === "marshadow" && form === "vastolordForm") {
    const sprite = stateData(MARSHADOW_VASTOLORD_SPRITES, state) ?? "idle/idle";
    return playerPath(`/marshadow/inFight/vastolordForm/${sprite}.webp`);
  }
  // Habilidade ativa (Killer Queen/Explosão de Stacks): não há pasta `special`
  // para nenhum personagem. O srGuaxinim já saiu acima com a pose do Bites the Dust;
  // quem não tiver sprite dedicado de habilidade cai no golpe básico.
  if (ALL_PREDICATES.isAbilityTrigger(state)) {
    return resolveBattleSprite(
      character,
      "attack",
      weapon,
      form,
      babidiAttackVariant,
    );
  }
  // Nenhum personagem tem `inFight/<pasta>/movement/dash.webp` hoje: o estado
  // de dash sempre caiu em imagem quebrada. Reaproveita o `run` do MESMO
  // conjunto de pastas (arma e forma incluídas) como fallback universal. Se
  // algum personagem ganhar arte própria de dash, o mapeamento precisa deixar
  // de cair aqui.
  if (state === "dash") {
    return resolveBattleSprite(
      character,
      "run",
      weapon,
      form,
      babidiAttackVariant,
      sigiloPhase,
    );
  }
  const folder = stateData(STATE_FOLDER, state);
  if (folder === null) {
    if (character === "yvel" && weapon) {
      return playerPath(`/${character}/inFight/${weapon}/${state}.webp`);
    }
    if (character === "drika" && weapon) {
      return playerPath(`/${character}/inFight/${weapon}/${state}.webp`);
    }
    if (character === "marshadow") {
      return playerPath(`/${character}/inFight/default/${state}.webp`);
    }
    if (character === "babidi") {
      return playerPath(
        `/babidi/inFight/${getBabidiAttackMode()}/${state}.webp`,
      );
    }
    return playerPath(`/${character}/inFight/${state}.webp`);
  }
  // O ematron aninha TODO o movimento em `inFight/movement/` (idle/jump/run
  // não ficam na raiz do inFight como no natsuki/marshadow). O override por
  // character + estado resolve isso (ex.: idle → movement/idle).
  const resolved =
    stateData(CHARACTER_STATE_FOLDER_ALT[character], state) ??
    (folder === "attack" && ATTACK_FOLDER_ALT.has(character)
      ? "attacks"
      : folder);
  // Babidi: o básico tem dois modos selecionáveis pelo jogador (withGun /
  // withMissile). No modo withGun usa as poses de mão; no modo withMissile
  // usa a animação padrão preAttack -> attack da pasta withMissile.
  if (character === "babidi" && folder === "attack") {
    if (getBabidiAttackMode() === "withMissile") {
      const file = state === "attack" ? "attack" : "preAttack";
      return playerPath(`/babidi/inFight/withMissile/attacks/${file}.webp`);
    }
    const variant = babidiAttackVariant ?? "right";
    const file =
      variant === "left"
        ? "leftHandAttack"
        : variant === "both"
          ? "bothSidesAttack"
          : "rightHandAttack";
    return playerPath(`/babidi/inFight/withGun/attacks/${file}.webp`);
  }
  if (character === "yvel" && weapon) {
    return playerPath(
      `/${character}/inFight/${weapon}/${resolved}/${state}.webp`,
    );
  }
  if (character === "drika" && weapon) {
    return playerPath(
      `/${character}/inFight/${weapon}/${resolved}/${state}.webp`,
    );
  }
  if (character === "marshadow") {
    return playerPath(`/${character}/inFight/default/${resolved}/${state}.webp`);
  }
  if (character === "babidi") {
    return playerPath(
      `/babidi/inFight/${getBabidiAttackMode()}/${resolved}/${state}.webp`,
    );
  }
  return playerPath(`/${character}/inFight/${resolved}/${state}.webp`);
}
