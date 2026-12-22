/**
 * Recorte da montaria para compor o personagem "sentado" sobre o pet, sem
 * gerar imagem nova.
 *
 * A MESMA sprite (`npcs/pets/<npcType>/follow/<dir>.webp`) é desenhada duas
 * vezes: a camada `back` (sprite inteira, atrás do player) e a camada `front`
 * (só a região da frente/cabeça, por cima do player). Só a `front` é recortada
 * (`clip-path: inset(top right bottom left)`), assim o corpo do personagem
 * inteiro fica visível sobre a montaria e só a parte do pet que deveria passar
 * na frente (cabeça/plumas) o sobrepõe.
 *
 * Chave = `npcType` do pet. Direção `left` reutiliza `right` (sprite espelhada).
 *
 * Sem entrada para um pet, usa o default heurístico por direção; adicione um
 * override aqui para afinar a silhueta de uma montaria específica.
 */
export type MountLayerClip = {
  /** Região frontal do pet desenhada por cima do personagem (cabeça/plumas). */
  front: string;
};

type MountDirection = "down" | "right" | "up";

const DEFAULT_MOUNT_LAYERS: Record<MountDirection, MountLayerClip> = {
  // De frente: a cabeça/plumas ficam na parte de cima da sprite.
  down: { front: "inset(0 0 55% 0)" },
  // De costas: a parte mais "perto" da câmera fica embaixo.
  up: { front: "inset(55% 0 0 0)" },
  // De lado: a cabeça fica à direita da sprite (left espelha right).
  right: { front: "inset(0 0 0 55%)" },
};

/** Overrides por montaria (npcType). Só o que precisar de ajuste fino. */
const MOUNT_LAYER_OVERRIDES: Partial<
  Record<string, Partial<Record<MountDirection, MountLayerClip>>>
> = {
  // Peru (turkey): ajuste inicial; afine os percentuais conforme a arte.
  turkey: {
    down: { front: "inset(100% 0 0 0)" },
    up: { front: "inset(100% 0 0 0)" },
    right: { front: "inset(0 0 0 80%)" },
  },
  // Lupita e Duque só têm a arte lateral (`default.webp`), usada também ao
  // andar na vertical: ali não há cabeça "na frente" para sobrepor (#759).
  lupita: {
    down: { front: "inset(100% 0 0 0)" },
    up: { front: "inset(100% 0 0 0)" },
    right: { front: "inset(0 0 0 70%)" },
  },
  duque: {
    down: { front: "inset(100% 0 0 0)" },
    up: { front: "inset(100% 0 0 0)" },
    // A cabeça dele fica à esquerda do arquivo.
    right: { front: "inset(0 70% 0 0)" },
  },
};

function resolveMountDirection(direction: Direction): MountDirection {
  if (direction === "left") return "right";
  return direction;
}

export function getMountLayerClip(
  npcType: string,
  direction: Direction,
): MountLayerClip {
  const dir = resolveMountDirection(direction);
  return MOUNT_LAYER_OVERRIDES[npcType]?.[dir] ?? DEFAULT_MOUNT_LAYERS[dir];
}
