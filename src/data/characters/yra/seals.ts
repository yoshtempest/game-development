/**
 * Selos da Yra: ela tem uma habilidade só ("Preparar"), que abre os selos; é a
 * combinação deles que decide a magia. Distâncias em px da arena.
 */

/** Menu de selos aberto: os quatro primeiros ou os que saem do "mix". */
export type YraSealMenu = "seals" | "mix";

export type YraSpellId =
  | "yraBlades"
  | "yraHydroPump"
  | "yraCage"
  | "yraPortal"
  | "yraVortex"
  | "yraClone";

export type YraSealOption = {
  id: string;
  /** Nome curto que aparece no botão. */
  label: string;
  /** Pose que vem logo depois de canalizar. */
  pose: PlayerYraSealState;
  /** O que o selo dispara; `null` abre o menu `mix` em vez de lançar. */
  spell: YraSpellId | null;
};

export const YRA_SEAL_MENUS: Record<YraSealMenu, readonly YraSealOption[]> = {
  seals: [
    {
      id: "conjuration",
      label: "Conjurar",
      pose: "yraConjuration",
      spell: "yraBlades",
    },
    { id: "spill", label: "Derramar", pose: "yraSpill", spell: "yraHydroPump" },
    { id: "focus", label: "Focar", pose: "yraFocus", spell: "yraCage" },
    { id: "mix", label: "Misturar", pose: "yraMix", spell: null },
  ],
  mix: [
    {
      id: "mixCanalizating",
      label: "Canalizar",
      pose: "yraCanalizating",
      spell: "yraPortal",
    },
    {
      id: "mixConjuration",
      label: "Conjurar",
      pose: "yraConjuration",
      spell: "yraVortex",
    },
    {
      id: "mixPreparing",
      label: "Preparar",
      pose: "yraPreparing",
      spell: "yraClone",
    },
  ],
};

/** Custo (mana), recarga e dano (vezes o ataque básico) de cada magia. */
export const YRA_SPELLS: Record<
  YraSpellId,
  { cost: number; cooldownMs: number; damage: number }
> = {
  /** Por lâmina; quem está perto leva mais de uma. */
  yraBlades: { cost: 12, cooldownMs: 3000, damage: 0.5 },
  /** Por pulso do jato. */
  yraHydroPump: { cost: 25, cooldownMs: 8000, damage: 0.4 },
  yraCage: { cost: 25, cooldownMs: 12000, damage: 0 },
  yraPortal: { cost: 20, cooldownMs: 4000, damage: 0 },
  yraVortex: { cost: 22, cooldownMs: 9000, damage: 1.6 },
  /** Por lâmina que o clone arremessa. */
  yraClone: { cost: 30, cooldownMs: 18000, damage: 0.5 },
};

export const YraConstants = {
  TICK_MS: 30,
  /** Altura das mãos, acima do chão. */
  HAND_HEIGHT_PX: 60,
  /** Tolerância vertical do acerto em volta do meio do corpo do inimigo. */
  HIT_HALF_HEIGHT_PX: 75,
  /** Raio do golpe em cada alvo: acerta um inimigo, não uma área. */
  HIT_CLUSTER_PX: 12,

  /** Tempo de cada pose. */
  CHANNEL_MS: 270,
  POSE_MS: 420,

  /** Ângulos do leque de lâminas, em graus acima da horizontal. */
  BLADE_ANGLES: [0, 9, 18, 30, 42],
  BLADE_SPEED_PX: 20,
  BLADE_HIT_PX: 45,
  /** Curto de propósito: a lâmina também acerta quem está colado nela. */
  BLADE_SPAWN_OFFSET_PX: 15,

  /** Folga vertical da lâmina do ataque básico: a do corpo a corpo. */
  BASIC_HIT_HALF_HEIGHT_PX: 150,

  BLADE_WIDTH_PX: 120,
  /** Acima disto a lâmina usa a arte diagonal, já desenhada em ~30°. */
  BLADE_DIAGONAL_FROM_DEG: 24,
  BLADE_DIAGONAL_ART_DEG: 30,

  BEAM_RANGE_PX: 620,
  BEAM_MS: 1300,
  /** Tempo até o jato alcançar a ponta. */
  BEAM_REVEAL_MS: 240,
  BEAM_PULSE_MS: 210,
  BEAM_PUSH_PX: 16,
  /** Altura das palmas na pose de derramar, de onde o jato sai. */
  BEAM_HAND_HEIGHT_PX: 88,
  BEAM_HEIGHT_PX: 40,

  /** Fração da vida máxima que ela cura cada vez que atravessa um portal. */
  PORTAL_HEAL_RATIO: 0.04,

  /** Alcance da prisão e do vórtice: a arena toda, mirando o mais próximo. */
  TARGET_RANGE_PX: 900,
  CAGE_MS: 2500,
  CAGE_WIDTH_PX: 170,

  VORTEX_LAUNCH_MS: 900,
  /** O vórtice segura o pouso por este tempo antes de sumir. */
  VORTEX_LINGER_MS: 180,
  VORTEX_HEIGHT_PX: 200,
  VORTEX_WIDTH_PX: 200,

  /** Clone de sombra: quanto dura, onde surge e como luta. */
  CLONE_MS: 10000,
  CLONE_OFFSET_PX: 70,
  CLONE_SPEED_PX: 5,
  /** Distância do inimigo em que ele para de andar e passa a arremessar. */
  CLONE_RANGE_PX: 260,
  CLONE_THROW_EVERY_MS: 1000,
  CLONE_THROW_POSE_MS: 300,
  /** Fumaça com que ele aparece e some. */
  CLONE_SMOKE_MS: 450,

  /**
   * Folga da trava de quem está preso ou no ar. A trava é renovada a cada
   * tick, então ela para junto com a batalha e some sozinha se o tick parar.
   */
  HOLD_GRACE_MS: 150,
} as const;
