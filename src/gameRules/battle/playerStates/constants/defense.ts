import {
  AIR_MELEE_STATES,
  GENKI_DAMA_STATES,
  NATSUKI_DOMAIN_STATES,
  BABIDI_PORTAL_STATES,
  SPHERE_STATES,
} from "./movement";

import { stateSet } from "../stateSet";
import { unionOf } from "../unionOf";

// ── Defesa e reação ───────────────────────────────────────
/** Defesa: bloqueio e a contra-ofensiva que sai dele. */
export const BLOCK_STATES = stateSet<PlayerBlockState>(
  "blocked",
  "blockAttack",
);
/** Reações que tiram o controle do jogador. */
export const HIT_REACTION_STATES = stateSet<PlayerHitState>("stun", "fallen");
/** Bloqueio ou atordoamento — o jogador não age, mas não está contido. */
export const BLOCK_OR_STUN_STATES = stateSet<PlayerState>("blocked", "stun");

// ── Travamento ────────────────────────────────────────────
/** Estados que seguram o personagem e travam novas ações. */
export const ACTION_LOCK_STATES = unionOf(
  stateSet<PlayerActionLockState>(
    "dash",
    "charging",
    "chargingKi",
    "mostHonored",
    "genkiDamaRising",
    "preparingGenkiDama",
    "throwGenkiDama",
    "preLaser",
    "laser",
    "granReyCero",
    "preThrowBomb",
    "throwBomb",
    "chargingKamehameha",
    "kamehameha",
    "throwArm",
    "copyArm",
    "castMagic",
    "yraPreparing",
    "yraCanalizating",
    "yraConjuration",
    "yraSpill",
    "yraFocus",
    "yraMix",
    "gutsSlashOne",
    "gutsSlashTwo",
    "gutsPreDash",
    "gutsVanish",
    "gutsDash",
    "gutsPreThrust",
    "gutsThrust",
    "gutsOpeningDomain",
    "escanorPreCut",
    "escanorCut",
    "dianePreSlam",
    "dianeSlam",
    "dianePreThrow",
    "dianeThrow",
    "escanorInvokSun",
    "escanorSentence",
  ),
  SPHERE_STATES,
  NATSUKI_DOMAIN_STATES,
  BABIDI_PORTAL_STATES,
);
/** O jogador não age: trava de ação, defesa ou reação a dano. */
export const CANNOT_ACT_STATES = unionOf(
  ACTION_LOCK_STATES,
  BLOCK_OR_STUN_STATES,
);
/** `idle` não entra: defesa em curso, atordoamento ou contido no chão. */
export const IDLE_BLOCKED_STATES = unionOf(
  BLOCK_OR_STUN_STATES,
  HIT_REACTION_STATES,
);
/** `idle` não sobrescreve estes — o estado em curso é mais importante. */
export const IDLE_PRESERVED_STATES = unionOf(
  ACTION_LOCK_STATES,
  stateSet<PlayerAirState>("jump"),
);
/** Passiva "O Abençoado": enquanto ativo nenhum golpe do NPC causa dano. */
export const INVULNERABLE_STATES = stateSet<PlayerHonoredState>("mostHonored");
/** Sem alvo ao alcance do NPC: invencível ou flutuando acima do golpe. */
export const NPC_UNHITTABLE_STATES = unionOf(
  INVULNERABLE_STATES,
  GENKI_DAMA_STATES,
);
/**
 * Estados em que o jogador não tem controle no plano horizontal: no ar
 * (não bloqueia, não dasha) ou durante o O Abençoado.
 */
export const HORIZONTAL_CONTROL_LOCKED_STATES = unionOf(
  stateSet<PlayerAirState>("jump"),
  INVULNERABLE_STATES,
);
/** Trava a entrada da habilidade ativa (defesa, atordoamento e O Abençoado). */
export const ABILITY_LOCKED_STATES = unionOf(
  BLOCK_OR_STUN_STATES,
  INVULNERABLE_STATES,
);

// ── Combo do ematron ──────────────────────────────────────
/** Golpes de solo do combo. */
export const GROUND_COMBO_STATES = stateSet<PlayerComboState>(
  "punch",
  "hook",
  "lowKick",
);
/** Qualquer golpe do combo, solo ou aéreo. */
export const COMBO_STATES = unionOf(GROUND_COMBO_STATES, AIR_MELEE_STATES);
