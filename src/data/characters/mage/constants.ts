/** Números do motor de magias. Distâncias em px da arena. */
export const MageConstants = {
  TICK_MS: 30,
  /** Altura da mão que lança, acima do chão. */
  HAND_HEIGHT_PX: 60,
  SPAWN_OFFSET_PX: 50,
  /** Tolerância vertical do acerto de projétil. */
  HIT_HEIGHT_PX: 110,
  /** Intervalo entre os disparos da mesma magia. */
  SHOT_GAP_MS: 150,
  /** Aviso antes de a magia de chão ou de céu acertar. */
  WINDUP_MS: 270,
  /** Quanto a magia parada continua visível depois do acerto. */
  LINGER_MS: 420,
  /** Inimigos mais próximos que isto um do outro levam o mesmo golpe. */
  HIT_CLUSTER_PX: 12,
  /** Alcance das magias que prendem o inimigo mais próximo. */
  PRISON_RANGE_PX: 600,
  /** Distância em que o inimigo puxado para. */
  PULL_STOP_PX: 90,
  WALL_OFFSET_PX: 120,
  WALL_HALF_WIDTH_PX: 30,
  TURRET_OFFSET_PX: 180,
  HEAL_EVERY_MS: 500,
  HEAL_RATIO: 0.01,
  HASTE_SPEED: 1.6,
} as const;

/** Classes cuja alma pode ser capturada (issue #728: "comum até épico"). */
export const CAPTURABLE_CLASSES: ReadonlySet<NPCClass> = new Set<NPCClass>([
  "common",
  "rare",
  "epic",
]);
