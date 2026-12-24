// PlayerState vem do escopo global (src/utils/types/global.d.ts) — fonte única.
import { EMATRON_AIR_GRAB_DURATION_MS } from "@/data/characters/ematron";
import {
  ONE_HUNDRED_MS,
  ONE_HUNDRED_FIFTY_MS,
  TWO_HUNDRED_MS,
  THREE_HUNDRED_MS,
  FOUR_HUNDRED_MS,
  FIVE_HUNDRED_MS,
  SIX_HUNDRED_MS,
  EIGHT_HUNDRED_MS,
} from "@/data/ms";

type AnimationStep = {
  next: PlayerState;
  duration: number; // ms
};

export const animationFlow: Record<PlayerState, AnimationStep | null> = {
  idle: null,

  crit: { next: "idle", duration: THREE_HUNDRED_MS },

  preAttack: { next: "attack", duration: ONE_HUNDRED_FIFTY_MS },
  attack: { next: "idle", duration: THREE_HUNDRED_MS },
  preKick: { next: "kick", duration: ONE_HUNDRED_MS },
  kick: { next: "idle", duration: THREE_HUNDRED_MS },
  punch: { next: "idle", duration: THREE_HUNDRED_MS },
  hook: { next: "idle", duration: THREE_HUNDRED_MS },
  lowKick: { next: "idle", duration: FIVE_HUNDRED_MS },
  airGrab: { next: "airKick", duration: EMATRON_AIR_GRAB_DURATION_MS },
  airKick: { next: "idle", duration: THREE_HUNDRED_MS },

  preWalk: { next: "walk", duration: ONE_HUNDRED_MS },
  walk: { next: "preRun", duration: TWO_HUNDRED_MS },

  preRun: { next: "run", duration: ONE_HUNDRED_FIFTY_MS },
  run: null, // contínuo

  preJump: null,
  jump: null,
  falling: null, // controlado pela gravidade
  fallingAttack: { next: "falling", duration: TWO_HUNDRED_MS },
  preAbilityInAir: { next: "abilityInAir", duration: ONE_HUNDRED_MS },
  abilityInAir: { next: "abilityInAirFinish", duration: TWO_HUNDRED_MS },
  abilityInAirFinish: { next: "idle", duration: ONE_HUNDRED_FIFTY_MS },

  preAbility: { next: "ability", duration: TWO_HUNDRED_MS },
  preAbility2: { next: "idle", duration: 0 },
  ability: { next: "idle", duration: FIVE_HUNDRED_MS },
  // Energia Dimensional do babidi: a sequência (portal, queda e explosão) é
  // conduzida pelo hook; o estado não avança sozinho.
  babidiPortalAttack: null,

  // Bomba de Fumaça da laricell: a coreografia é dos timers do `useSmokeBomb`.
  preThrowBomb: null,
  throwBomb: null,

  throwArm: { next: "idle", duration: FOUR_HUNDRED_MS },
  copyArm: { next: "idle", duration: FIVE_HUNDRED_MS },

  castMagic: { next: "idle", duration: THREE_HUNDRED_MS },

  // Selos da Yra: a sequência canalizar -> selo é do tick do `useYraSeals`.
  yraPreparing: null,
  yraCanalizating: null,
  yraConjuration: null,
  yraSpill: null,
  yraFocus: null,
  yraMix: null,

  // Modo Guts do Samuel: a sequência das poses é do tick do `useGutsSkills`.
  gutsSlashOne: null,
  gutsSlashTwo: null,
  gutsPreDash: null,
  gutsVanish: null,
  gutsDash: null,
  gutsPreThrust: null,
  gutsThrust: null,
  gutsOpeningDomain: null,
  // Machado do Escanor e martelo da Diane: o tick é do `useSamuelWeaponSkills`.
  escanorPreCut: null,
  escanorCut: null,
  dianePreSlam: null,
  dianeSlam: null,
  dianePreThrow: null,
  dianeThrow: null,

  // Modo Escanor do Samuel: a sequência é do tick do `useEscanorDomain`.
  escanorInvokSun: null,
  escanorSentence: null,

  dash: { next: "idle", duration: THREE_HUNDRED_MS },

  // Carregar energia (#737): dura enquanto o botão estiver pressionado — quem
  // devolve ao idle é o release (`useChargeEnergy`).
  charging: null,

  // Só nome de sprite: a pose do ematron ao carregar energia (#740).
  chargingKi: null,

  blocked: null,
  blockAttack: { next: "idle", duration: THREE_HUNDRED_MS },

  stun: { next: "idle", duration: FIVE_HUNDRED_MS },

  idleCrounched: null,
  walkCrounched: null,

  fallen: null,

  // Passiva "O Abençoado" do natsuki: estado mantido pelo time scale/timer
  // durante a sequência do honored-one, não avança sozinho — o useScene força
  // `idle` quando o áudio termina.
  mostHonored: null,

  // Conversão de energia amaldiçoada em cura do natsuki: `heal` (cura fraca)
  // e `heal2` (>= 5% da vida máxima) usam sprites próprios por 300ms e voltam
  // para idle. O efeito `healEffect.webp` é overlay do `PlayerBattle`.
  heal: { next: "idle", duration: SIX_HUNDRED_MS },
  heal2: { next: "idle", duration: SIX_HUNDRED_MS },

  // Emote/taunt (sem dano): idle2 → idle3 → idle. Qualquer ação sobrescreve.
  idle2: { next: "idle3", duration: SIX_HUNDRED_MS },
  idle3: { next: "idle", duration: SIX_HUNDRED_MS },
  // Sentado: fica na pose até o jogador agir ou apanhar.
  sitting: null,

  // Genki Dama do ematron: estados controlados pelo hold (useEmatronGenkiDama),
  // não avançam sozinhos — o hook troca os sprites conforme a fase.
  genkiDamaRising: null,
  preparingGenkiDama: null,
  throwGenkiDama: null,

  // Laser da Forma Vastolord do marshadow: `preLaser` segura a pose de carga
  // durante o intro e `laser` a do disparo por 3s; os dois são trocados pelo
  // hook (useVastolordLaser), que restaura o idle quando o feixe termina.
  preLaser: null,
  laser: null,

  // Kamehameha do ematron: fase de disparo (efeito) mantida pelo hook
  // `useKamehameha`, que restaura o idle quando o efeito (2s) termina.
  kamehameha: null,

  // Kamehameha do ematron: fase de carregamento (sprite `chargingKamehameha.webp`)
  // controlada pelo hook `useKamehameha` (2.8s), que troca para o disparo
  // (`kamehameha`) quando o carregamento termina.
  chargingKamehameha: null,

  // "Gran Rey Cero" do marshadow: estado mantido pelo hook enquanto a lâmina
  // corre/rasteja (useGranReyCero), que restaura o idle no fade-out.
  granReyCero: null,

  // "I Am Atomic" do marshadow: estados da sequência controlados pelo hook
  // (useAtomic), que restaura o idle quando a animação termina.
  preparingAtomic: null,
  finalizatingAtomic: null,

  // Expansão de Domínio do marshadow: estados da sequência controlados pelo hook
  // (useDomainExpansion), que restaura o idle quando o mugetsuEffect termina.
  preMugetsu: null,
  mugetsu: null,

  hakai: null,

  // Expansão de Domínio do natsuki (Muryōkūsho): o hook
  // (useNatsukiDomainExpansion) segura a pose `rioiki.webp` por 5s e restaura o
  // idle quando o domínio (e a quebra do vidro) termina.
  rioiki: null,

  // Esferas do natsuki (blue/red + a fusão na purple): estados da sequência
  // Setup controlados pelo hook (useNatsukiSpheres), que restaura o idle ao
  // fim do cast/arremesso. `purpleJunction` é o sprite de fusão.
  purpleJunction: null,
  sphereCast: null,
  sphereMove: null,
  sphereFire: null,
  blueSphereControl: null,
};

type AbilityFlowOverride = {
  preAbility: { next: PlayerState; duration: number };
  preAbility2: { next: PlayerState; duration: number };
  // Opcional: como `ability` normalmente avança sozinho para `idle`, o srGuaxinim
  // o segura (duração gigante) durante toda a coreografia da Killer Queen.
  // O hook `useSrGuaxinimKillerQueen` força `idle` quando a sequência termina.
  ability?: { next: PlayerState; duration: number };
};

export const CHARACTER_ABILITY_FLOWS: Partial<
  Record<CharacterId, AbilityFlowOverride>
> = {
  natsuki: {
    preAbility: { next: "preAbility2", duration: FOUR_HUNDRED_MS },
    preAbility2: { next: "ability", duration: EIGHT_HUNDRED_MS },
  },
  srGuaxinim: {
    preAbility: { next: "preAbility2", duration: FOUR_HUNDRED_MS },
    preAbility2: { next: "ability", duration: FIVE_HUNDRED_MS },
    ability: { next: "idle", duration: 999_999_999 },
  },
};

export function getAbilityFlowOverride(
  characterId: CharacterId,
): AbilityFlowOverride | null {
  return CHARACTER_ABILITY_FLOWS[characterId] ?? null;
}

/**
 * Nomes antigos dos estados de habilidade, de quando a família ainda se chamava
 * "special". Existe só para a leitura de dados persistidos (frames de replay
 * gravados antes do rename) — o código novo nunca usa estes literais.
 */
export const LEGACY_PLAYER_STATE_ALIASES: Record<string, PlayerState> = {
  preSpecial: "preAbility",
  preSpecial2: "preAbility2",
  special: "ability",
  preSpecialInAir: "preAbilityInAir",
  specialInAir: "abilityInAir",
  specialInAirFinish: "abilityInAirFinish",
};

/** Resolve um estado vindo de dado antigo (replay) para o nome atual. */
export function migratePlayerState(state: PlayerState): PlayerState {
  return LEGACY_PLAYER_STATE_ALIASES[state] ?? state;
}
