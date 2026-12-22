/**
 * Comportamento de uma magia na arena. A regra mora no tipo e os números no
 * dado: magia nova que se comporte como uma existente é só mais uma linha na
 * tabela. Distâncias em px da arena.
 */
export type SpellShape =
  /** Voa reto e some no primeiro inimigo (`pierce` atravessa todos). */
  | {
      kind: "projectile";
      speed: number;
      size: number;
      count?: number;
      /** Quantidade por nível de carga, no lugar de crescer em tamanho. */
      countByLevel?: readonly [number, number, number];
      pierce?: boolean;
      /** Curva até o inimigo mais próximo. */
      homing?: boolean;
    }
  /** Brota do chão à frente do mago depois de um aviso curto. */
  | { kind: "eruption"; reach: number; radius: number }
  /** Varre a arena, acerta cada inimigo uma vez e o empurra. */
  | { kind: "wave"; speed: number; size: number; push: number }
  /** Cai do céu no inimigo mais próximo. */
  | { kind: "strike"; radius: number }
  /** Golpe curto na frente do mago. */
  | { kind: "melee"; reach: number; radius: number }
  /** Pega todos os inimigos da arena e os congela. */
  | { kind: "freezeAll"; durationMs: number }
  /** Prende o inimigo mais próximo; `stun` também impede de atacar. */
  | { kind: "prison"; durationMs: number; stun?: boolean }
  /** Move todos os inimigos: positivo afasta, negativo traz para perto. */
  | { kind: "shove"; distance: number }
  | { kind: "haste"; durationMs: number }
  /** Escudo, em fração da vida máxima. */
  | { kind: "armor"; shieldRatio: number }
  | { kind: "wall"; durationMs: number }
  | { kind: "blind"; durationMs: number; missChance: number }
  /** Cura enquanto o botão está pressionado. */
  | { kind: "channelHeal" }
  /** Planta que ataca quem estiver perto dela. */
  | { kind: "turret"; durationMs: number; everyMs: number; radius: number }
  | { kind: "captureSoul" }
  | { kind: "necromancy" };

export type MageSpell = {
  id: string;
  name: string;
  description: string;
  /** Mana por uso. */
  cost: number;
  /** Multiplicador do ataque básico, por acerto. 0 = não causa dano. */
  damage: number;
  shape: SpellShape;
};
