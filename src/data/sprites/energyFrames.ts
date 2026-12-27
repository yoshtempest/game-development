import { playerPath } from "@/utils/paths";

/** Tempo de cada quadro da energia em volta do personagem. */
export const ENERGY_FRAME_MS = 180;

/**
 * Quadros de `inFight/energy/` por personagem (#739), na ordem da animação.
 *
 * Personagem fora da lista usa as partículas padrão do carregamento. Para
 * incluir um, coloque de 2 a 3 imagens na pasta e liste os nomes aqui.
 */
const ENERGY_FRAMES: Partial<Record<CharacterId, readonly string[]>> = {
  yra: ["one", "two"],
  natsuki: ["one"],
  marshadow: ["one", "two"],
  camyKaze: ["one", "two"],
  srGuaxinim: ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"],
};

/** Pose de quem tem uma arte própria para carregar energia, em `inFight/`. */
const ENERGY_POSES: Partial<Record<CharacterId, string>> = {
  yra: "habilities/stamps/canalizating",
  natsuki: "habilities/Setup/one",
  camyKaze: "attacks/attack",
  srGuaxinim: "habilities/chargeEnergy/charge",
};

/** Sprite do personagem carregando; `null` segue a pose padrão do estado. */
export function getEnergyPose(character: CharacterId): string | null {
  const pose = ENERGY_POSES[character];
  return pose ? playerPath(`/${character}/inFight/${pose}.webp`) : null;
}

/** Quem tem arte própria de energia não usa as partículas padrão. */
export function hasEnergyFrames(character: CharacterId): boolean {
  return ENERGY_FRAMES[character] !== undefined;
}

/** Caminhos dos quadros de energia; vazio quando o personagem não tem arte. */
export function getEnergyFrames(character: CharacterId): string[] {
  return (ENERGY_FRAMES[character] ?? []).map((frame) =>
    playerPath(`/${character}/inFight/energy/${frame}.webp`),
  );
}
