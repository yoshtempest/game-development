import {
  ONE_THOUSAND_FIVE_HUNDRED_MS,
  ONE_THOUSAND_MS,
  SIX_HUNDRED_MS,
  TWO_HUNDRED_FIFTY_MS,
  TWO_THOUSAND_MS,
} from "@/data/ms";

/**
 * Números do Rick Tóxico (issue #458). Ficam em `data/` e não no arquivo de
 * ataque porque três camadas diferentes leem a mesma regra: o ataque (fumaça),
 * o pipeline de projétil do `useAi` (veneno do frasco) e o `useBattleCore`
 * (passiva sobre o básico do jogador). Duplicar a chance em cada lugar seria
 * o primeiro passo para elas divergirem no balanceamento.
 */

/** Chance de o frasco envenenar ao acertar o jogador (5%, pela issue). */
export const RICK_FLASK_POISON_CHANCE = 0.05;

/**
 * Passiva: chance de envenenar o jogador a cada ataque básico que ele dá no
 * Rick (2%, pela issue). Só o básico conta — special e habilidades não.
 */
export const RICK_PASSIVE_POISON_CHANCE = 0.02;

/**
 * Duração da fumaça que sobe do frasco quebrado. A issue pede "vários ticks
 * de pouquíssimo dano"; 1s com tick de 250ms dá quatro ticks por frasco.
 * Decisão para revisar no PR.
 */
export const RICK_SMOKE_DURATION_MS = ONE_THOUSAND_MS;

/** Intervalo entre ticks de dano da fumaça. */
export const RICK_SMOKE_TICK_MS = TWO_HUNDRED_FIFTY_MS;

/**
 * Multiplicador de cada tick da fumaça sobre o golpe base do NPC. Baixo de
 * propósito: os quatro ticks somados ficam abaixo de meio golpe.
 */
export const RICK_SMOKE_TICK_MULTIPLIER = 0.1;

/**
 * Meia largura (px) da nuvem de fumaça. O jogador que sai dessa faixa para de
 * tomar tick — a fumaça fica onde o frasco quebrou, não segue o alvo.
 */
export const RICK_SMOKE_RADIUS = 60;

/** Pose de apontar, comum aos bichos e ao Morty. É o aviso do jogador. */
export const RICK_POINT_MS = SIX_HUNDRED_MS;

/**
 * Habilidade 1: cinco bichos entram pela borda atrás do Rick e cruzam o mapa
 * na direção apontada. Rente ao chão: quem pula passa por cima.
 */
export const RICK_CRITTERS_COOLDOWN_MS = 9_000;
export const RICK_CRITTER_COUNT = 5;
/** Distância entre um bicho e o próximo na fila. */
export const RICK_CRITTER_GAP = 150;
/** Pixels por tick (20 ms) da IA. */
export const RICK_CRITTER_SPEED = 9;
export const RICK_CRITTER_RADIUS = 35;
export const RICK_CRITTER_DAMAGE = 0.5;

/** Habilidade 2: o Morty tremendo atrás de uma arma maior que ele. */
export const RICK_MORTY_COOLDOWN_MS = 14_000;
/** Tempo entre o Morty aparecer e o tiro sair. */
export const RICK_MORTY_AIM_MS = 900;
export const RICK_MORTY_LASER_MS = TWO_THOUSAND_MS;
export const RICK_MORTY_LASER_TICK_MS = 40;
/** Distância do Morty à frente do Rick. */
export const RICK_MORTY_OFFSET = 70;

/** Expansão de domínio: torre, rede sobre o mapa e explosão. */
export const RICK_DOMAIN_COOLDOWN_MS = 30_000;
export const RICK_DOMAIN_FIRST_DELAY_MS = 16_000;
export const RICK_DOMAIN_TOWER_MS = ONE_THOUSAND_FIVE_HUNDRED_MS;
export const RICK_DOMAIN_NET_MS = ONE_THOUSAND_FIVE_HUNDRED_MS;
export const RICK_DOMAIN_BLAST_MS = SIX_HUNDRED_MS;
/** Um golpe de 1 de dano a cada 10 ms de explosão, pela issue. */
export const RICK_DOMAIN_HIT_MS = 10;
