import {
  FIVE_HUNDRED_MS,
  ONE_HUNDRED_TWENTY_MS,
  ONE_HUNDRED_MS,
  TEN_THOUSAND_MS,
  TWENTY_THOUSAND_MS,
  FIVE_THOUSAND_MS,
  THREE_HUNDRED_MS,
  THREE_THOUSAND_MS,
  TWO_HUNDRED_MS,
  TWO_HUNDRED_TWENTY_MS,
  ONE_THOUSAND_MS,
} from "@/data/ms";

/**
 * Constantes do ataque básico do babidi: projétil de energia (sprite alterna
 * entre `yellowDog` e `blueDog`) disparado da mão a cada golpe — uma mão por
 * vez (alternando entre ataques), ou as duas quando há inimigos nos dois lados
 * do player.
 */
export const BabidiEnergyConstants = {
  /** Velocidade horizontal do projétil (px lógicos por tick de 20ms). */
  SPEED_PER_TICK: 20,
  /** Distância horizontal do spawn em relação ao centro do player. */
  SPAWN_OFFSET_X: 52,
  /** Altura do spawn: fração da altura do sprite renderizado (nível da mão). */
  HAND_HEIGHT_RATIO: 0.55,
  /** Raio horizontal da colisão com o alvo (espelha a geometria do melee). */
  HIT_RANGE_X: 60,
  /** Tolerância vertical da colisão e da detecção de lado (espelha o melee). */
  VERTICAL_TOLERANCE: 150,
  /** Margem além do mapa para destruir o projétil que saiu da arena. */
  OFFSCREEN_MARGIN: 40,
  /** Largura do sprite renderizado (a altura segue o aspect do arquivo). */
  SPRITE_WIDTH: 100,
} as const;

/**
 * Shield de bloqueio do babidi (`inFight/shield.webp`): substitui o sprite de
 * bloqueio do personagem. Surge no lado de quem ataca, pisca em silhueta branca
 * e some sozinho quando o personagem fica um tempo sem ser atacado.
 */
export const BabidiShieldConstants = {
  /** Tempo sem ser atacado antes de começar o fade-out, em ms. */
  HOLD_MS: FIVE_HUNDRED_MS,
  /** Duração do fade-out, em ms. */
  FADE_MS: TWO_HUNDRED_TWENTY_MS,
  /** Duração do "blink" de surgimento (silhueta branca → imagem normal), em ms. */
  BLINK_MS: ONE_HUNDRED_TWENTY_MS,
} as const;

/** Rede de pesca do babidi: root curto, inquebrável e com custo/cooldown. */
export const BabidiFishingNetConstants = {
  /** Fração da energia MÁXIMA consumida ao lançar a rede (10%). */
  COST_RATIO: 0.1,
  /** Recarga base entre lançamentos (10s, antes do CDR). */
  COOLDOWN_MS: TEN_THOUSAND_MS,
  /** Tempo que o inimigo principal fica imobilizado. */
  ROOT_MS: THREE_THOUSAND_MS,
  /** Duração da animação de queda da rede sobre o alvo (ms). */
  FALL_MS: 400,
} as const;

/** Expansão de Domínio do babidi (Machine Gama). */
export const BabidiDomainConstants = {
  /** Vida do Machine Gama como múltiplo da vida máxima do jogador. */
  MACHINE_GAMA_HP_MULTIPLIER: 10,
  /** Tamanho do Machine Gama em relação ao personagem (issue #706). */
  MACHINE_GAMA_SCALE: 3,
  /** Mísseis disparados sozinhos durante o domínio, e o intervalo entre eles. */
  DOMAIN_MISSILES: 8,
  DOMAIN_MISSILE_EVERY_MS: FIVE_HUNDRED_MS,
  /** Rajada do ataque sob controle, espaço entre os mísseis e recarga. */
  ATTACK_MISSILES: 4,
  ATTACK_MISSILE_SPACING: 14,
  ATTACK_COOLDOWN_MS: 900,
  /** Tremor e explosões pequenas, antes da explosão final. */
  EXPLOSION_MS: 1400,
  /** Estilhaços voando e sumindo, depois da explosão final. */
  SHATTER_MS: 1500,
  /** Raio e força (vezes o dano do personagem) da explosão final. */
  BLAST_RADIUS: 260,
  BLAST_DAMAGE: 4,
  /** Autodestruição: fração da vida máxima arrancada de quem está no raio. */
  SELF_DESTRUCT_RATIO: 0.8,
  /** Salto do jogador para fora do Machine Gama que explode. */
  DISMOUNT_JUMP_FORCE: 18,
  DISMOUNT_STEP_PX: 9,
  /** Altura (px lógicos) em que os propulsores seguram o Machine Gama. */
  THRUSTERS_HOVER_Y: 220,
  /** Subida por tick da gravidade (16ms) até a altura de voo. */
  THRUSTERS_RISE_PER_TICK: 6,
  /** Energia dimensional gasta pelos propulsores, e a cada quanto tempo. */
  THRUSTERS_COST: 1,
  THRUSTERS_COST_EVERY_MS: 100,
} as const;

/**
 * Laser dos olhos do Machine Gama (#713). Valores são default de balanceamento
 * ainda não validado pelo autor (decisão para revisar no PR).
 */
export const BabidiMachineGamaLaserConstants = {
  DURATION_MS: 2_000,
  /** Revelação e recolhimento do feixe. */
  TRANSITION_MS: 300,
  TICK_MS: 100,
  /** Fração do dano base por tick (~5x o dano base no disparo inteiro). */
  DAMAGE_RATIO: 0.25,
  /** Empurrão por tick, para longe do Machine Gama. */
  PUSH_PX: 8,
  BEAM_HEIGHT: 60,
  /** Olhos do Machine Gama: altura e avanço, como fração da altura dele. */
  EYE_HEIGHT_RATIO: 0.7,
  EYE_FORWARD_RATIO: 0.16,
  /** Distância mínima da mira: inimigo colado não deixa o feixe na vertical. */
  MIN_AIM_DISTANCE: 40,
  /** Meia largura do corpo do alvo na checagem de acerto. */
  TARGET_HALF_WIDTH: 40,
  COOLDOWN_MS: TEN_THOUSAND_MS,
} as const;

/**
 * "Energia Dimensional" simples: o portal aéreo abre acima do inimigo principal
 * e a bomba cai de lá. Sem par de portais e sem teletransporte.
 */
export const BabidiBombDropConstants = {
  /** Fração da energia MÁXIMA consumida (10%). */
  COST_RATIO: 0.1,
  /** Recarga base entre usos (10s, antes do CDR). */
  COOLDOWN_MS: TEN_THOUSAND_MS,
  /** Tempo do sprite `upAttack` antes de o portal abrir. */
  WINDUP_MS: THREE_HUNDRED_MS,
  /** Tempo do portal aberto antes de a bomba começar a cair. */
  PORTAL_MS: TWO_HUNDRED_MS,
  /** Duração da queda da bomba até o alvo. */
  FALL_MS: FIVE_HUNDRED_MS,
  /** Duração da explosão no alvo. */
  EXPLOSION_MS: ONE_THOUSAND_MS,
  /** Altura lógica do portal acima dos pés do inimigo principal. */
  PORTAL_HEIGHT: TWO_HUNDRED_MS,
  /** Passo do tick da queda/explosão. */
  TICK_MS: ONE_HUNDRED_MS,
  /** Largura renderizada da bomba. */
  BOMB_SIZE: 70,
  /** Largura renderizada do portal aéreo. */
  PORTAL_SIZE: 90,
  /** Largura renderizada da explosão (`bigExplosion.webp`). */
  EXPLOSION_SIZE: 480,
  /** Dano da explosão como múltiplo do ataque básico. */
  DAMAGE_MULTIPLIER: 3,
} as const;

/**
 * Modo Tóxico do babidi (issue #438): transformação temporária inspirada no
 * "Rick tóxico" (#457/#458) — babidi verde, derretido e raivoso.
 *
 * Enquanto ativa, cada projétil do ataque básico (energia ou míssil) que acerta
 * o inimigo principal tem `POISON_CHANCE` de envenená-lo. O veneno reusa o
 * mesmo status de NPC do encantamento de arma (`npcEnchantUntilRef.poison`),
 * então o tick de dano e o número flutuante vêm do `useStatusDots` — não existe
 * um segundo caminho de DoT no NPC.
 *
 * Valores são default de balanceamento ainda não validado pelo autor
 * (decisão para revisar no PR).
 */
export const BabidiToxicFormConstants = {
  /** Fração da energia MÁXIMA consumida ao ativar (20%). */
  COST_RATIO: 0.2,
  /** Duração da transformação. */
  DURATION_MS: TEN_THOUSAND_MS,
  /** Recarga base contada a partir da ativação (20s, antes do CDR). */
  COOLDOWN_MS: TWENTY_THOUSAND_MS,
  /** Chance (0–1) de envenenar o inimigo principal a cada acerto do básico. */
  POISON_CHANCE: 0.3,
  /** Duração do veneno aplicado no NPC (renovada, não acumulada). */
  POISON_DURATION_MS: FIVE_THOUSAND_MS,
} as const;
