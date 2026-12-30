import { playerPath } from "@/utils/paths";
import { ONE_THOUSAND_MS } from "@/data/ms";

/** Tempo de cada quadro da energia em volta do personagem. */
export const ENERGY_FRAME_MS = 180;

/** Intervalo em que um extra (onomatopeia) aparece ao redor de quem carrega. */
export const ENERGY_EXTRA_INTERVAL_MS = ONE_THOUSAND_MS;

/**
 * Quadros de `inFight/energy/` por personagem (#739), na ordem da animação.
 *
 * Personagem fora da lista usa as partículas padrão do carregamento. Para
 * incluir um, coloque de 2 a 3 imagens na pasta e liste os nomes aqui.
 */
const ENERGY_FRAMES: Partial<Record<CharacterId, readonly string[]>> = {
  yra: ["one", "two"],
  natsuki: ["one", "two", "three", "four", "five"],
  marshadow: ["one", "two"],
  camyKaze: ["one", "two"],
  srGuaxinim: ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"],
  babidi: ["one", "two"],
  laricell: ["one", "two"],
};

/** Pose de quem tem uma arte própria para carregar energia, em `inFight/`. */
const ENERGY_POSES: Partial<Record<CharacterId, string>> = {
  yra: "habilities/stamps/canalizating",
  natsuki: "habilities/Setup/one",
  camyKaze: "attacks/attack",
  srGuaxinim: "habilities/chargeEnergy/charge",
  babidi: "withMissile/attacks/attack"
};

/**
 * Layout próprio da carga: `side` põe os quadros ao lado do personagem, na
 * direção em que ele olha, em vez de envolvê-lo; `extras` são onomatopeias de
 * `inFight/energy/extras/` que aparecem uma por vez ao redor dele.
 */
const ENERGY_LAYOUTS: Partial<
  Record<CharacterId, { side: boolean; extras: readonly string[] }>
> = {
  srGuaxinim: { side: true, extras: ["one", "two", "three", "four"] },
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

/** Os quadros ficam ao lado (na direção) em vez de envolvendo o personagem. */
export function hasSideEnergyFrames(character: CharacterId): boolean {
  return ENERGY_LAYOUTS[character]?.side === true;
}

/** Caminhos das onomatopeias que aparecem ao redor durante a carga. */
export function getEnergyExtras(character: CharacterId): string[] {
  return (ENERGY_LAYOUTS[character]?.extras ?? []).map((extra) =>
    playerPath(`/${character}/inFight/energy/extras/${extra}.webp`),
  );
}
