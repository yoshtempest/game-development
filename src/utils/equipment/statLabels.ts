import type { EquipmentStats } from "@/utils/types/player/equipment";

// `Record<string, …>` aceitaria qualquer chave e um stat novo cairia no
// fallback mostrando a chave crua para o jogador.
const STAT_LABELS: Partial<Record<keyof EquipmentStats, string>> = {
  hp: "HP",
  strength: "Força",
  technique: "Técnica",
  spirit: "Espírito",
  cooldownReduction: "Redução de cooldown",
  armor: "Armadura",
  shield: "Escudo",
  vampirism: "Vampirismo",
  universalVampirism: "Vampirismo Universal",
  reflect: "Reflexão",
  tenacity: "Tenacidade",
  luck: "Sorte",
  maxHpDamage: "Dano HP",
  trueDamage: "Dano Real",
};

export function getStatLabel(key: string): string {
  return STAT_LABELS[key as keyof EquipmentStats] ?? key;
}
