export type Props = {
  npcType: string;
  npcLevel: number;
  npcClass:
    "common" | "rare" | "epic" | "boss" | "legendary" | "supreme" | "omega";
  difficulty: NpcDifficulty;
  npcPhase: number;
  npcStatMultiplier?: number;
  npcArmorBonus?: number;
  /**
   * Luta amistosa: ignora nível/build do save e usa o personagem em NV.100,
   * com os mesmos atributos para os dois lados. Nada de progresso é escrito —
   * o "NV.100" existe só durante a batalha.
   */
  friendlyLevel100?: boolean;
  /** Nível temporário usado em lutas roteirizadas (ex.: Natsuki Nv.50 vs Sukuna, #933). */
  forcedLevel?: number;
};
