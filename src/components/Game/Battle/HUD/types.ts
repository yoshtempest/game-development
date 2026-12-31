import type { CharacterId } from "@/data/characters/list";
type BattleHUDState = {
  playerHP: number;
  playerMaxHp: number;
  playerShield: number;
  npcHP: number;
  /** Máximo real: já considera a vida fixa de quem não segue a tabela. */
  npcMaxHp: number;
  delicia: number;
  hitsToSpecial: number;
  blockGauge: number;
  blockLimit: number;
  npcBlockGauge: number;
  npcBlockLimit: number;
  energy?: number;
  mana?: number;
  manaMax?: number;
};

/** Oponente do duelo PvP, exibido no painel que normalmente é do NPC. */
export type BattleHudOpponent = {
  name: string;
  character: CharacterId;
  level: number;
  maxHp: number;
};

/** Parceiro do co-op 2v1, com a barra exibida abaixo do jogador local. */
export type BattleHudPartner = {
  name: string;
  character: CharacterId;
  hp: number;
  maxHp: number;
};

/** Fúria e Armadura de Berserker do Samuel, só com a espada do Guts na mão. */
export type BerserkerHud = {
  fury: number;
  active: boolean;
  remainingMs: number;
};

/** Almas da Drika no HUD (0..5) e quantas estão sendo carregadas no hold. */
export type DrikaSoulsHudState = {
  souls: number;
  chargingSouls: number;
};

export type BattleHudProps = {
  berserker?: BerserkerHud;
  drikaSouls?: DrikaSoulsHudState;
  battle: BattleHUDState;
  npcType?: string;
  npcLevel?: number;
  summons?: SummonedNpc[];
  allies?: SummonedNpc[];
  isAlfa?: boolean;
  /** Gauge do special do NPC (alfas). undefined = sem special. */
  npcSpecialGauge?: number;
  /** Forma especial ativa (Forma Vastolord): troca a face do HUD do jogador. */
  playerForm?: "vastolordForm";
  /** Escudo Machine Gama (vida extra) do Babidi. */
  machineGamaShield?: number;
  machineGamaShieldMax?: number;
  opponent?: BattleHudOpponent | null;
  partner?: BattleHudPartner | null;
  /** Luta amistosa: o painel do jogador mostra Nv.100 em vez do nível do save. */
  pvpFriendly?: boolean;
  /** Nível temporário do jogador em lutas roteirizadas (ex.: Natsuki Nv.50, #933). */
  forcedPlayerLevel?: number;
};
