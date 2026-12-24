import { getNpcStatusMultipliers } from "@/data/npc/statusMultipliers";
import type { DamageArmor } from "@/utils/types/battle/damageKind";

/**
 * Status por dificuldade × classe: vida base e o ganho por nível de vida, dano
 * e armadura.
 *
 * A vida base é da classe, e não uma só para todos: com base única, um chefe
 * de nível 9 tinha quase a vida de um comum. A armadura cresce pouco de
 * propósito, porque ela divide o dano e transformava o Insano numa esponja. O
 * alvo de cada faixa está em `docs/melhorias/dificuldade.md`.
 */
type ClassStats = { baseHp: number; hp: number; dmg: number; armor: number };

const DIFFICULTY_STATS: Record<
  NpcDifficulty,
  Record<NPCClass, ClassStats>
> = {
  easy: {
    common: { baseHp: 90, hp: 0.5, dmg: 0.15, armor: 1 },
    rare: { baseHp: 90, hp: 1, dmg: 0.35, armor: 2 },
    epic: { baseHp: 110, hp: 3, dmg: 0.8, armor: 3 },
    boss: { baseHp: 140, hp: 6, dmg: 2, armor: 4 },
    legendary: { baseHp: 300, hp: 20, dmg: 4, armor: 5 },
    supreme: { baseHp: 500, hp: 25, dmg: 5, armor: 6 },
    omega: { baseHp: 700, hp: 30, dmg: 6, armor: 7 },
  },
  medium: {
    common: { baseHp: 180, hp: 6, dmg: 1, armor: 2 },
    rare: { baseHp: 260, hp: 9, dmg: 1.6, armor: 3 },
    epic: { baseHp: 380, hp: 14, dmg: 2.4, armor: 4 },
    boss: { baseHp: 420, hp: 20, dmg: 3.4, armor: 5 },
    legendary: { baseHp: 700, hp: 40, dmg: 6, armor: 6 },
    supreme: { baseHp: 1000, hp: 45, dmg: 8, armor: 6 },
    omega: { baseHp: 1500, hp: 60, dmg: 10, armor: 8 },
  },
  hard: {
    common: { baseHp: 220, hp: 8, dmg: 1.5, armor: 2.5 },
    rare: { baseHp: 320, hp: 12, dmg: 2.3, armor: 3.5 },
    epic: { baseHp: 470, hp: 19, dmg: 3.4, armor: 5 },
    boss: { baseHp: 530, hp: 27, dmg: 4.7, armor: 6 },
    legendary: { baseHp: 900, hp: 52, dmg: 8, armor: 7 },
    supreme: { baseHp: 1300, hp: 58, dmg: 11, armor: 7.5 },
    omega: { baseHp: 1900, hp: 75, dmg: 13, armor: 9 },
  },
  insano: {
    common: { baseHp: 260, hp: 10, dmg: 2, armor: 3 },
    rare: { baseHp: 380, hp: 16, dmg: 3, armor: 4 },
    epic: { baseHp: 560, hp: 24, dmg: 4.4, armor: 6 },
    boss: { baseHp: 640, hp: 34, dmg: 6, armor: 7 },
    legendary: { baseHp: 1100, hp: 65, dmg: 10, armor: 8 },
    supreme: { baseHp: 1700, hp: 75, dmg: 14, armor: 9 },
    omega: { baseHp: 2400, hp: 95, dmg: 17, armor: 11 },
  },
};

const BASE_DAMAGE = 5;

/**
 * Multiplicador global dos status do NPC principal. Cada jogador na mesma
 * batalha vale 150% da base: dois jogadores deixam o NPC com 3x vida, dano e
 * armadura. O alfa dobra por cima disso.
 */
export function getNpcStatMultiplier(
  isAlfa: boolean,
  playerCount: number,
): number {
  const coop = playerCount > 1 ? playerCount * 1.5 : 1;
  return (isAlfa ? 2 : 1) * coop;
}

/**
 * Status do NPC: base por nível × classe × dificuldade, multiplicados pelo
 * `multiplier` global (alfa, estrela de pet) e pelos multiplicadores próprios
 * do tipo (`NPC_STATUS_MULTIPLIERS`, 5º parâmetro opcional) — que é o que
 * permite dois bosses da mesma classe terem perfis diferentes (dano, vida e
 * as duas colunas de armadura podem puxar para lados opostos).
 */
export function getNpcStats(
  level: number,
  npcClass: NPCClass,
  difficulty: NpcDifficulty,
  multiplier: number = 1,
  npcType?: string,
): { hp: number; damage: number; armor: DamageArmor } {
  const classStats = DIFFICULTY_STATS[difficulty][npcClass];
  const status = getNpcStatusMultipliers(npcType ?? "");
  const armor = Math.round(level * classStats.armor * multiplier);

  return {
    hp: Math.round(
      (classStats.baseHp + level * classStats.hp) * multiplier * status.hp,
    ),
    damage: Math.round(
      (BASE_DAMAGE + level * classStats.dmg) * multiplier * status.damage,
    ),
    /**
     * Mesma base nas duas colunas (como no equipamento), mas os
     * multiplicadores do NPC separam as colunas: um boss só físico ou com
     * fraqueza mágica declara o desvio em `NPC_STATUS_MULTIPLIERS`
     * (`data/npc/statusMultipliers.ts`).
     */
    armor: {
      physical: Math.round(armor * status.physicalArmor),
      magical: Math.round(armor * status.magicalArmor),
    },
  };
}

/** Ajudante invocado cai mais rápido que o mesmo NPC lutando sozinho. */
const SUMMON_HP_RATIO = 0.5;
const MINION_CLASSES: ReadonlySet<NPCClass> = new Set<NPCClass>([
  "common",
  "rare",
  "epic",
]);

/**
 * Vida de um invocado. A vida base da classe vale para uma luta só dele; em
 * bando, ela tornava o campo impossível de limpar. Chefe que luta ao lado de
 * outro (companheiro) mantém a vida cheia.
 */
export function getSummonMaxHp(hp: number, npcClass: NPCClass): number {
  return MINION_CLASSES.has(npcClass) ? Math.round(hp * SUMMON_HP_RATIO) : hp;
}
