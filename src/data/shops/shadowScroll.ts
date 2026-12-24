/** Pergaminho da técnica das sombras (issue #444): dá o Mahoraga como pet. */
export const SHADOW_SCROLL = {
  petId: "pet_mahoraga",
  name: "Pergaminho das Sombras",
  /** Dez vezes a recompensa de uma lenda. */
  price: 1000,
} as const satisfies { petId: EquipmentId; name: string; price: number };
